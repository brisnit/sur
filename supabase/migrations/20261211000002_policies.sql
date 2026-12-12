-- Sur — row level security, permission helpers and integrity triggers.
-- Principle: the client is never trusted. Members can only touch their own rows; staff powers come
-- from public.user_roles × public.role_permissions; points, stamps and audit rows are written only by
-- SECURITY DEFINER functions that clients cannot call directly.

-- ————— helpers —————
create or replace function public.has_permission(p text)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.user_roles ur
    join public.role_permissions rp on rp.role = ur.role
    join public.profiles pr on pr.id = ur.user_id
    where ur.user_id = auth.uid() and rp.permission = p and pr.suspended_at is null and pr.deleted_at is null
  );
$$;

create or replace function public.manages_location(slug text)
returns boolean language sql stable security definer set search_path = public as $$
  select public.has_permission('cafes.edit') and (
    exists (select 1 from public.user_roles where user_id = auth.uid() and role in ('super_admin', 'administrator'))
    or exists (select 1 from public.user_roles where user_id = auth.uid() and role = 'cafe_manager' and location_slug = slug)
  );
$$;

create or replace function public.is_following(author uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.follows where follower = auth.uid() and target_kind = 'member' and target = author::text);
$$;

create or replace function public.is_blocked_between(other uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.blocks where (blocker = auth.uid() and blocked = other) or (blocker = other and blocked = auth.uid()));
$$;

create or replace function public.is_active_member()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and suspended_at is null and deleted_at is null);
$$;

create or replace function public.current_role_label()
returns public.app_role language sql stable security definer set search_path = public as $$
  select role from public.user_roles where user_id = auth.uid()
  order by array_position(array['super_admin','administrator','editor','community_moderator','cafe_manager','athlete','member']::public.app_role[], role)
  limit 1;
$$;

-- Internal: append to the audit log. Not callable by clients.
create or replace function public.write_audit(action text, target text, note text default null)
returns void language sql security definer set search_path = public as $$
  insert into public.audit_log (actor, actor_role, action, target, note) values (auth.uid(), public.current_role_label(), action, target, note);
$$;

-- Internal: idempotent, capped point awards. Duplicate keys are ignored, never double-counted.
create or replace function public.award_points(uid uuid, k text, pts int, why text)
returns boolean language plpgsql security definer set search_path = public as $$
declare
  weekly_cap int := coalesce((select value::int from public.reward_rules where key = 'max_approved_post_rewards_per_week'), 3);
begin
  if k like 'post:%' and (
    select count(*) from public.points_ledger where user_id = uid and key like 'post:%' and created_at > now() - interval '7 days'
  ) >= weekly_cap then
    return false;
  end if;
  insert into public.points_ledger (user_id, key, points, reason) values (uid, k, pts, why) on conflict (user_id, key) do nothing;
  return found;
end;
$$;

create or replace function public.grant_stamp(uid uuid, sid text)
returns void language sql security definer set search_path = public as $$
  insert into public.member_stamps (user_id, stamp_id) select uid, sid where exists (select 1 from public.stamps where id = sid)
  on conflict do nothing;
$$;

revoke all on function public.write_audit(text, text, text) from public, anon, authenticated;
revoke all on function public.award_points(uuid, text, int, text) from public, anon, authenticated;
revoke all on function public.grant_stamp(uuid, text) from public, anon, authenticated;

-- ————— enable RLS everywhere —————
-- Not FORCEd: the definer functions above run as the table owner and must bypass RLS; clients never do.
do $$
declare t text;
begin
  foreach t in array array[
    'profiles','role_permissions','user_roles','follows','blocks','saved_items','sports','athletes','athlete_partnerships',
    'media_assets','series','videos','stories','locations','menu_items','menu_availability','products','product_variants',
    'cafe_orders','cafe_order_items','favorite_orders','shop_orders','shop_order_items','subscriptions','challenges',
    'community_posts','post_media','post_moderation','comments','post_reactions','reports','challenge_entries','events',
    'event_registrations','reward_rules','rewards','points_ledger','redemptions','stamps','member_stamps','watch_progress',
    'notifications','campaigns','audit_log'
  ] loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;

-- ————— profiles —————
create policy profiles_select_own on public.profiles for select using (id = auth.uid() or public.has_permission('accounts.suspend'));
create policy profiles_insert_own on public.profiles for insert with check (id = auth.uid());
create policy profiles_update_own on public.profiles for update using (id = auth.uid() or public.has_permission('accounts.suspend')) with check (id = auth.uid() or public.has_permission('accounts.suspend'));

-- Public face of a member: only the fields they chose to share; minors never expose hometown.
create view public.public_profiles with (security_barrier) as
  select id, handle, display_name, avatar_path,
    case when (public_fields ->> 'hometown')::boolean and not is_minor then hometown end as hometown,
    case when (public_fields ->> 'interests')::boolean then interests end as interests,
    is_minor
  from public.profiles
  where deleted_at is null and suspended_at is null;
grant select on public.public_profiles to anon, authenticated;

create or replace function public.profiles_guard()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  new.is_minor := new.birth_year is not null and extract(year from now())::int - new.birth_year < 18;
  new.updated_at := now();
  if tg_op = 'UPDATE' and not public.has_permission('accounts.suspend') then
    if new.suspended_at is distinct from old.suspended_at then raise exception 'Only staff can suspend accounts'; end if;
  end if;
  if tg_op = 'UPDATE' and new.suspended_at is distinct from old.suspended_at then
    perform public.write_audit(case when new.suspended_at is null then 'accounts.reinstate' else 'accounts.suspend' end, new.handle);
  end if;
  return new;
end;
$$;
create trigger profiles_guard before insert or update on public.profiles for each row execute function public.profiles_guard();

-- ————— roles —————
create policy role_permissions_read on public.role_permissions for select to authenticated using (true);
create policy user_roles_read on public.user_roles for select using (user_id = auth.uid() or public.has_permission('roles.assign'));
-- super_admin is never grantable through the API: insert it with the service role in SQL.
create policy user_roles_insert on public.user_roles for insert with check (public.has_permission('roles.assign') and role <> 'super_admin' and granted_by = auth.uid());
create policy user_roles_delete on public.user_roles for delete using (public.has_permission('roles.assign') and role <> 'super_admin');

create or replace function public.user_roles_audit()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then perform public.write_audit('roles.assign', new.user_id::text, new.role::text);
  else perform public.write_audit('roles.revoke', old.user_id::text, old.role::text); end if;
  return null;
end;
$$;
create trigger user_roles_audit after insert or delete on public.user_roles for each row execute function public.user_roles_audit();

-- ————— member-owned rows —————
create policy follows_own on public.follows for all using (follower = auth.uid()) with check (follower = auth.uid());
create policy blocks_own on public.blocks for all using (blocker = auth.uid()) with check (blocker = auth.uid());
create policy saved_own on public.saved_items for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy favorites_own on public.favorite_orders for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy watch_own on public.watch_progress for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy notifications_own_read on public.notifications for select using (user_id = auth.uid());
create policy notifications_own_mark on public.notifications for update using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ————— published content: readable by everyone, writable by permission —————
create policy sports_read on public.sports for select using (true);
create policy sports_write on public.sports for all using (public.has_permission('content.edit')) with check (public.has_permission('content.edit'));
create policy media_read on public.media_assets for select using (true);
create policy media_write on public.media_assets for all using (public.has_permission('content.edit')) with check (public.has_permission('content.edit'));

create policy athletes_read on public.athletes for select using (status = 'published' or public.has_permission('content.edit'));
create policy athletes_write on public.athletes for all using (public.has_permission('content.edit')) with check (public.has_permission('content.edit'));
create policy partnerships_staff on public.athlete_partnerships for all using (public.has_permission('content.publish')) with check (public.has_permission('content.publish'));

-- A real (non-fictional) athlete can only be published with a verified, unexpired partnership.
create or replace function public.athletes_publish_guard()
returns trigger language plpgsql set search_path = public as $$
begin
  if new.status = 'published' and not new.fictional and not exists (
    select 1 from public.athlete_partnerships p
    where p.athlete_slug = new.slug and p.verified_at is not null and (p.expires_at is null or p.expires_at >= current_date)
  ) then
    raise exception 'Real athletes need a verified partnership before publishing';
  end if;
  if new.status = 'published' and not public.has_permission('content.publish') then
    raise exception 'Publishing requires content.publish';
  end if;
  return new;
end;
$$;
create trigger athletes_publish_guard before insert or update on public.athletes for each row execute function public.athletes_publish_guard();

create policy series_read on public.series for select using (status = 'published' or public.has_permission('content.edit'));
create policy series_write on public.series for all using (public.has_permission('content.edit')) with check (public.has_permission('content.edit'));
create policy videos_read on public.videos for select using ((status = 'published' and published_at <= now()) or public.has_permission('content.edit'));
create policy videos_write on public.videos for all using (public.has_permission('content.edit')) with check (public.has_permission('content.edit') and (status <> 'published' or public.has_permission('content.publish')));
create policy stories_read on public.stories for select using ((status = 'published' and published_at <= now()) or public.has_permission('content.edit'));
create policy stories_write on public.stories for all using (public.has_permission('content.edit')) with check (public.has_permission('content.edit') and (status <> 'published' or public.has_permission('content.publish')));

create policy locations_read on public.locations for select using (true);
create policy locations_update on public.locations for update using (public.manages_location(slug)) with check (public.manages_location(slug));
create policy menu_read on public.menu_items for select using (true);
create policy menu_write on public.menu_items for all using (public.has_permission('cafes.edit')) with check (public.has_permission('cafes.edit'));
create policy availability_read on public.menu_availability for select using (true);
create policy availability_write on public.menu_availability for all using (public.manages_location(location_slug)) with check (public.manages_location(location_slug));
create policy products_read on public.products for select using (status = 'published' or public.has_permission('content.edit'));
create policy products_write on public.products for all using (public.has_permission('content.publish')) with check (public.has_permission('content.publish'));
create policy variants_read on public.product_variants for select using (true);
create policy variants_write on public.product_variants for all using (public.has_permission('content.publish')) with check (public.has_permission('content.publish'));

create policy challenges_read on public.challenges for select using (status = 'published' or public.has_permission('campaigns.manage'));
create policy challenges_write on public.challenges for all using (public.has_permission('campaigns.manage')) with check (public.has_permission('campaigns.manage'));
create policy campaigns_read on public.campaigns for select using ((live and channel = 'home banner') or public.has_permission('campaigns.manage'));
create policy campaigns_write on public.campaigns for all using (public.has_permission('campaigns.manage')) with check (public.has_permission('campaigns.manage'));

create policy stamps_read on public.stamps for select using (true);
create policy stamps_write on public.stamps for all using (public.has_permission('rewards.configure')) with check (public.has_permission('rewards.configure'));
create policy rewards_read on public.rewards for select using (true);
create policy rewards_write on public.rewards for all using (public.has_permission('rewards.configure')) with check (public.has_permission('rewards.configure'));
create policy reward_rules_read on public.reward_rules for select using (true);
create policy reward_rules_write on public.reward_rules for all using (public.has_permission('rewards.configure')) with check (public.has_permission('rewards.configure'));

-- ————— community: approval gating —————
create policy posts_select on public.community_posts for select using (
  public.has_permission('community.moderate')
  or (author = auth.uid() and status <> 'removed')
  or (
    status = 'approved'
    and not public.is_blocked_between(author)
    and (visibility = 'public' or (visibility = 'followers' and public.is_following(author)))
  )
);
-- New posts always enter the queue as 'pending', whatever the client sends.
create policy posts_insert on public.community_posts for insert with check (author = auth.uid() and public.is_active_member() and status = 'pending' and rights_confirmed_at is not null);
create policy posts_update on public.community_posts for update using (author = auth.uid() or public.has_permission('community.moderate')) with check (author = auth.uid() or public.has_permission('community.moderate'));
create policy posts_delete on public.community_posts for delete using (author = auth.uid() or public.has_permission('community.moderate'));

create or replace function public.posts_guard()
returns trigger language plpgsql security definer set search_path = public as $$
declare moderator boolean := public.has_permission('community.moderate') or public.has_permission('community.feature');
begin
  if tg_op = 'INSERT' then
    new.status := 'pending';
    new.recognition := null;
    new.staff_pick := false;
    new.stoked_count := 0;
    new.published_at := null;
    new.author_is_minor := coalesce((select is_minor from public.profiles where id = new.author), false);
    -- Minors' posts are never placed in local discovery: drop the region entirely.
    if new.author_is_minor then new.region := null; end if;
    return new;
  end if;

  -- Moderation fields change only through post_moderation (which runs as definer with a flag).
  if current_setting('sur.moderating', true) is distinct from 'on' then
    if new.status is distinct from old.status then
      -- The only status change an author may make: resubmit after changes were requested.
      if not (old.status = 'changes_requested' and new.status = 'pending' and new.author = auth.uid()) then
        raise exception 'Post status changes go through moderation';
      end if;
    end if;
    if new.recognition is distinct from old.recognition or new.staff_pick is distinct from old.staff_pick
       or new.published_at is distinct from old.published_at or new.author_is_minor is distinct from old.author_is_minor
       or new.author is distinct from old.author then
      raise exception 'Protected post fields';
    end if;
    new.stoked_count := old.stoked_count;
    -- Editing the content of a live post sends it back through review.
    if old.status = 'approved' and not moderator and (new.caption, new.story, new.region, new.visibility) is distinct from (old.caption, old.story, old.region, old.visibility) then
      new.status := 'pending';
    end if;
  end if;
  new.updated_at := now();
  return new;
end;
$$;
create trigger posts_guard before insert or update on public.community_posts for each row execute function public.posts_guard();

create policy post_media_select on public.post_media for select using (exists (select 1 from public.community_posts p where p.id = post_id));
create policy post_media_insert on public.post_media for insert with check (exists (select 1 from public.community_posts p where p.id = post_id and p.author = auth.uid()));
create policy post_media_delete on public.post_media for delete using (exists (select 1 from public.community_posts p where p.id = post_id and (p.author = auth.uid() or public.has_permission('community.moderate'))));

create policy moderation_read on public.post_moderation for select using (
  public.has_permission('community.moderate') or exists (select 1 from public.community_posts p where p.id = post_id and p.author = auth.uid())
);
create policy moderation_insert on public.post_moderation for insert with check (
  moderator = auth.uid() and (
    (action in ('approve', 'request_changes', 'reject', 'remove', 'restore') and public.has_permission('community.moderate'))
    or (action in ('recognize', 'staff_pick') and public.has_permission('community.feature'))
  )
);

-- Applies a moderation decision to its post, notifies the author, awards points once, audits.
create or replace function public.apply_moderation()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  p public.community_posts;
  pts int := coalesce((select value::int from public.reward_rules where key = 'approved_post_points'), 50);
  ch public.challenges;
begin
  select * into p from public.community_posts where id = new.post_id for update;
  if new.action in ('recognize', 'staff_pick') and p.status <> 'approved' then raise exception 'Only approved posts can be recognized'; end if;
  if new.action = 'restore' and p.status <> 'removed' then raise exception 'Only removed posts can be restored'; end if;

  perform set_config('sur.moderating', 'on', true);
  update public.community_posts set
    status = case new.action
      when 'approve' then 'approved' when 'restore' then 'approved'
      when 'request_changes' then 'changes_requested' when 'reject' then 'rejected' when 'remove' then 'removed'
      else status end::public.post_status,
    recognition = case when new.action = 'recognize' then new.recognition else recognition end,
    staff_pick = staff_pick or new.action = 'staff_pick',
    published_at = case when new.action in ('approve', 'restore') then coalesce(published_at, now()) else published_at end
  where id = new.post_id;
  perform set_config('sur.moderating', 'off', true);

  if new.action = 'approve' then
    perform public.award_points(p.author, 'post:' || p.id, pts, 'Your post was approved');
    for ch in select c.* from public.challenges c join public.challenge_entries e on e.challenge_slug = c.slug where e.post_id = p.id loop
      if not (ch.adults_only and p.author_is_minor) then
        perform public.award_points(p.author, 'challenge:' || ch.slug, ch.reward_points, 'Challenge: ' || ch.title);
        perform public.grant_stamp(p.author, (select id from public.stamps where ref = ch.slug limit 1));
      end if;
    end loop;
  end if;

  insert into public.notifications (user_id, title, body, href) values (
    p.author,
    case new.action when 'approve' then 'Your post is live' when 'request_changes' then 'Changes requested'
      when 'reject' then 'Post not approved' when 'remove' then 'Post removed' when 'recognize' then 'You made ' || new.recognition
      else 'Post updated' end,
    coalesce(new.note, left(p.caption, 120)),
    '/lineup/post/' || p.id
  );
  perform public.write_audit('post.' || new.action, p.id::text, concat_ws(' · ', new.recognition, new.note));
  return new;
end;
$$;
create trigger apply_moderation after insert on public.post_moderation for each row execute function public.apply_moderation();

create policy comments_select on public.comments for select using (
  (not hidden or public.has_permission('community.moderate')) and exists (select 1 from public.community_posts p where p.id = post_id)
);
-- Comments are off on posts by members under 18, and on anything not yet approved.
create policy comments_insert on public.comments for insert with check (
  author = auth.uid() and public.is_active_member() and exists (
    select 1 from public.community_posts p where p.id = post_id and p.status = 'approved' and not p.author_is_minor and not public.is_blocked_between(p.author)
  )
);
create policy comments_delete on public.comments for delete using (author = auth.uid() or public.has_permission('community.moderate'));
create policy comments_hide on public.comments for update using (public.has_permission('community.moderate')) with check (public.has_permission('community.moderate'));

create policy reactions_select on public.post_reactions for select using (user_id = auth.uid());
create policy reactions_insert on public.post_reactions for insert with check (
  user_id = auth.uid() and exists (select 1 from public.community_posts p where p.id = post_id and p.status = 'approved' and p.author <> auth.uid())
);
create policy reactions_delete on public.post_reactions for delete using (user_id = auth.uid());

create or replace function public.reactions_count()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform set_config('sur.moderating', 'on', true);
  if tg_op = 'INSERT' then update public.community_posts set stoked_count = stoked_count + 1 where id = new.post_id;
  else update public.community_posts set stoked_count = greatest(0, stoked_count - 1) where id = old.post_id; end if;
  perform set_config('sur.moderating', 'off', true);
  return null;
end;
$$;
create trigger reactions_count after insert or delete on public.post_reactions for each row execute function public.reactions_count();

create policy reports_insert on public.reports for insert with check (reporter = auth.uid() and status = 'open');
create policy reports_select on public.reports for select using (reporter = auth.uid() or public.has_permission('community.moderate'));
create policy reports_resolve on public.reports for update using (public.has_permission('community.moderate')) with check (public.has_permission('community.moderate') and resolved_by = auth.uid());

create policy entries_select on public.challenge_entries for select using (exists (select 1 from public.community_posts p where p.id = post_id));
create policy entries_insert on public.challenge_entries for insert with check (
  user_id = auth.uid()
  and exists (select 1 from public.community_posts p where p.id = post_id and p.author = auth.uid())
  and exists (select 1 from public.challenges c where c.slug = challenge_slug and c.status = 'published' and now() between c.starts_at and c.ends_at
              and not (c.adults_only and coalesce((select is_minor from public.profiles where id = auth.uid()), false)))
);

-- ————— orders —————
-- Clients may only create sandbox orders. Live orders are written by the server after Square confirms
-- payment, using the service role (which bypasses RLS by design).
create policy cafe_orders_select on public.cafe_orders for select using (user_id = auth.uid() or public.manages_location(location_slug));
create policy cafe_orders_insert on public.cafe_orders for insert with check (
  (user_id = auth.uid() or user_id is null) and mode = 'sandbox' and status = 'received'
  and not (select ordering_paused from public.locations where slug = location_slug)
);
create policy cafe_orders_staff_update on public.cafe_orders for update using (public.manages_location(location_slug)) with check (public.manages_location(location_slug));
create policy cafe_items_select on public.cafe_order_items for select using (exists (select 1 from public.cafe_orders o where o.id = order_id));
create policy cafe_items_insert on public.cafe_order_items for insert with check (exists (select 1 from public.cafe_orders o where o.id = order_id and o.user_id = auth.uid() and o.placed_at > now() - interval '5 minutes'));

create policy shop_orders_select on public.shop_orders for select using (user_id = auth.uid() or public.has_permission('content.publish'));
create policy shop_orders_insert on public.shop_orders for insert with check ((user_id = auth.uid() or user_id is null) and mode = 'sandbox');
create policy shop_items_select on public.shop_order_items for select using (exists (select 1 from public.shop_orders o where o.id = order_id));
create policy shop_items_insert on public.shop_order_items for insert with check (exists (select 1 from public.shop_orders o where o.id = order_id and o.user_id = auth.uid()));

create policy subs_own on public.subscriptions for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ————— events —————
create policy events_read on public.events for select using (status = 'published' or public.has_permission('events.manage'));
create policy events_write on public.events for all using (public.has_permission('events.manage')) with check (public.has_permission('events.manage'));
create policy registrations_select on public.event_registrations for select using (user_id = auth.uid() or public.has_permission('events.manage'));
create policy registrations_insert on public.event_registrations for insert with check (user_id = auth.uid() and public.is_active_member());
create policy registrations_cancel on public.event_registrations for delete using (user_id = auth.uid());
create policy registrations_checkin on public.event_registrations for update using (public.has_permission('events.manage')) with check (public.has_permission('events.manage'));

-- Capacity, waitlist, closed RSVPs and age limits are decided here, not by the client.
create or replace function public.registrations_guard()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  ev public.events;
  taken int;
  minor boolean;
begin
  select * into ev from public.events where slug = new.event_slug for update;
  if tg_op = 'INSERT' then
    if ev.rsvp_closed then raise exception 'RSVPs are closed'; end if;
    if ev.starts_at < now() then raise exception 'This event has started'; end if;
    select is_minor into minor from public.profiles where id = new.user_id;
    if ev.min_age is not null and ev.min_age >= 18 and coalesce(minor, false) then raise exception 'This event is 18+'; end if;
    select count(*) into taken from public.event_registrations where event_slug = new.event_slug and status = 'registered';
    new.status := case when taken >= ev.capacity then 'waitlist' else 'registered' end;
    new.checked_in_at := null;
  elsif new.checked_in_at is not null and old.checked_in_at is null then
    new.checked_in_by := auth.uid();
    perform public.award_points(new.user_id, 'event:' || ev.slug, ev.points, 'Attended: ' || ev.title);
    if ev.stamp_id is not null then perform public.grant_stamp(new.user_id, ev.stamp_id); end if;
    perform public.write_audit('events.check_in', ev.slug, new.user_id::text);
  end if;
  return new;
end;
$$;
create trigger registrations_guard before insert or update on public.event_registrations for each row execute function public.registrations_guard();

-- Promote the first waitlisted member when someone cancels.
create or replace function public.registrations_promote()
returns trigger language plpgsql security definer set search_path = public as $$
declare nxt uuid;
begin
  if old.status = 'registered' then
    select user_id into nxt from public.event_registrations where event_slug = old.event_slug and status = 'waitlist' order by created_at limit 1;
    if nxt is not null then
      update public.event_registrations set status = 'registered' where event_slug = old.event_slug and user_id = nxt;
      insert into public.notifications (user_id, title, body, href) values (nxt, 'A spot opened up', 'You''re off the waitlist.', '/events/' || old.event_slug);
    end if;
  end if;
  return null;
end;
$$;
create trigger registrations_promote after delete on public.event_registrations for each row execute function public.registrations_promote();

-- ————— Ritual Club —————
create policy ledger_own on public.points_ledger for select using (user_id = auth.uid());
create policy redemptions_own on public.redemptions for select using (user_id = auth.uid());
create policy member_stamps_own on public.member_stamps for select using (user_id = auth.uid());
-- No insert/update/delete policies: ledger, redemptions and stamps are written only by definer functions.

create or replace function public.redeem_reward(reward text)
returns text language plpgsql security definer set search_path = public as $$
declare
  r public.rewards;
  bal int;
  n int;
  lid uuid;
  c text := 'SUR-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));
begin
  if not public.is_active_member() then raise exception 'Sign in to redeem'; end if;
  select * into r from public.rewards where id = reward;
  if r is null or not r.available then raise exception 'This reward is not available'; end if;
  if r.adults_only and (select is_minor from public.profiles where id = auth.uid()) then raise exception 'Not available for members under 18'; end if;
  perform pg_advisory_xact_lock(hashtext(auth.uid()::text)); -- serialize concurrent redemptions per member
  select coalesce(sum(points), 0) into bal from public.points_ledger where user_id = auth.uid();
  if bal < r.cost then raise exception 'Not enough points'; end if;
  select count(*) + 1 into n from public.redemptions where user_id = auth.uid() and reward_id = reward;
  insert into public.points_ledger (user_id, key, points, reason) values (auth.uid(), 'redeem:' || reward || ':' || n, -r.cost, 'Redeemed: ' || r.title) returning id into lid;
  insert into public.redemptions (user_id, reward_id, code, ledger_id) values (auth.uid(), reward, c, lid);
  return c;
end;
$$;
revoke all on function public.redeem_reward(text) from public, anon;
grant execute on function public.redeem_reward(text) to authenticated;

-- Points for a completed café or shop order, called by the server after fulfilment/payment webhooks.
create or replace function public.award_order_points(order_id uuid)
returns void language plpgsql security definer set search_path = public as $$
declare o public.cafe_orders;
  rate int := coalesce((select value::int from public.reward_rules where key = 'cafe_points_per_dollar'), 10);
begin
  select * into o from public.cafe_orders where id = order_id and status in ('completed', 'delivered');
  if o.user_id is null then return; end if;
  perform public.award_points(o.user_id, 'order:' || o.number, (o.subtotal_cents * rate) / 100, 'Café order ' || o.number);
  perform public.award_points(o.user_id, 'cafe:' || o.location_slug, coalesce((select value::int from public.reward_rules where key = 'first_visit_bonus'), 150), 'First visit: ' || o.location_slug);
  perform public.grant_stamp(o.user_id, 'stamp-cafe-' || o.location_slug);
end;
$$;
revoke all on function public.award_order_points(uuid) from public, anon, authenticated;

-- ————— audit log: append-only —————
create policy audit_read on public.audit_log for select using (public.has_permission('audit.read'));
create or replace function public.audit_immutable()
returns trigger language plpgsql as $$ begin raise exception 'audit_log is append-only'; end; $$;
create trigger audit_no_update before update or delete on public.audit_log for each row execute function public.audit_immutable();

-- Location ops changes are audited.
create or replace function public.locations_audit()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.ordering_paused is distinct from old.ordering_paused then
    perform public.write_audit('cafes.ordering', new.slug, case when new.ordering_paused then 'Ordering paused' else 'Ordering resumed' end);
  end if;
  if new.notice is distinct from old.notice then perform public.write_audit('cafes.notice', new.slug, new.notice); end if;
  return null;
end;
$$;
create trigger locations_audit after update on public.locations for each row execute function public.locations_audit();
