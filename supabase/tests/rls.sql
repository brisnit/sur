-- RLS behaviour tests. Run against a scratch database after migrations + seed:
--   psql -v ON_ERROR_STOP=1 -f supabase/tests/rls.sql
-- Each check raises an exception on failure; the script ends with "ALL RLS CHECKS PASSED".
begin;

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'ana@example.test'),
  ('00000000-0000-0000-0000-00000000000b', 'ben@example.test'),
  ('00000000-0000-0000-0000-00000000000c', 'mod@example.test'),
  ('00000000-0000-0000-0000-00000000000d', 'kid@example.test'),
  ('00000000-0000-0000-0000-00000000000e', 'root@example.test');
insert into public.profiles (id, handle, display_name, birth_year) values
  ('00000000-0000-0000-0000-00000000000a', 'ana', 'Ana', 1994),
  ('00000000-0000-0000-0000-00000000000b', 'ben', 'Ben', 1990),
  ('00000000-0000-0000-0000-00000000000c', 'mod', 'Mod', 1988),
  ('00000000-0000-0000-0000-00000000000d', 'kid', 'Kid', extract(year from now())::int - 16),
  ('00000000-0000-0000-0000-00000000000e', 'root', 'Root', 1980);
insert into public.user_roles (user_id, role) values
  ('00000000-0000-0000-0000-00000000000c', 'community_moderator'),
  ('00000000-0000-0000-0000-00000000000e', 'super_admin');
insert into public.locations (slug, name, kind, address, city, region, hours) values ('sc', 'SC', 'cafe', '1 Main', 'SC', 'OC', '{}');
insert into public.events (slug, title, kind, starts_at, ends_at, venue, address, capacity, status, stamp_id)
  values ('tiny', 'Tiny', 'cupping', now() + interval '2 days', now() + interval '2 days 2 hours', 'SC', '1 Main', 1, 'published', null);

create temp table ids (k text primary key, v uuid);
grant all on ids to authenticated;

create or replace function pg_temp.as_user(uid text) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
  perform set_config('request.jwt.claim.sub', uid, true); -- older auth.uid() implementations read this
  perform set_config('role', 'authenticated', true);
end $$;
create or replace function pg_temp.expect_error(stmt text, label text) returns void language plpgsql as $$
begin
  begin execute stmt; exception when others then raise notice 'ok (blocked): %', label; return; end;
  raise exception 'FAIL — should have been blocked: %', label;
end $$;
create or replace function pg_temp.expect(cond boolean, label text) returns void language plpgsql as $$
begin
  if not cond then raise exception 'FAIL: %', label; end if;
  raise notice 'ok: %', label;
end $$;

-- 1. A member's post always enters as pending, whatever status they send.
select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
insert into public.community_posts (author, kind, caption, region, status, rights_confirmed_at, staff_pick)
  values ('00000000-0000-0000-0000-00000000000a', 'photo', 'Dawn session', 'North County', 'approved', now(), true);
insert into ids select 'p1', id from public.community_posts where caption = 'Dawn session';
select pg_temp.expect((select status = 'pending' and not staff_pick from public.community_posts where id = (select v from ids where k = 'p1')), 'new post forced to pending, staff_pick stripped');

-- 2. Author cannot approve their own post or write moderation rows.
select pg_temp.expect_error($$update public.community_posts set status = 'approved' where caption = 'Dawn session'$$, 'author self-approval');
select pg_temp.expect_error($$insert into public.post_moderation (post_id, action, moderator) select v, 'approve', '00000000-0000-0000-0000-00000000000a' from ids where k = 'p1'$$, 'member writing moderation');
select pg_temp.expect_error($$insert into public.points_ledger (user_id, key, points, reason) values ('00000000-0000-0000-0000-00000000000a', 'x', 9999, 'free points')$$, 'member writing ledger');
select pg_temp.expect_error($$insert into public.community_posts (author, kind, caption, region, rights_confirmed_at) values ('00000000-0000-0000-0000-00000000000a', 'photo', 'Spot', '33.4624, -117.6819', now())$$, 'coordinates in region');
select pg_temp.expect_error($$insert into public.community_posts (author, kind, caption, rights_confirmed_at) values ('00000000-0000-0000-0000-00000000000b', 'photo', 'Impersonation', now())$$, 'posting as someone else');

-- 3. Pending posts are invisible to other members.
select pg_temp.as_user('00000000-0000-0000-0000-00000000000b');
select pg_temp.expect((select count(*) = 0 from public.community_posts where caption = 'Dawn session'), 'pending post hidden from others');
select pg_temp.expect_error($$insert into public.comments (post_id, author, body) select v, '00000000-0000-0000-0000-00000000000b', 'nice' from ids where k = 'p1'$$, 'commenting on unapproved post');

-- 4. Moderator approves → visible, points awarded exactly once, audit written.
select pg_temp.as_user('00000000-0000-0000-0000-00000000000c');
select pg_temp.expect_error($$insert into public.post_moderation (post_id, action, moderator) select v, 'reject', '00000000-0000-0000-0000-00000000000c' from ids where k = 'p1'$$, 'reject without a note');
insert into public.post_moderation (post_id, action, moderator) select v, 'approve', '00000000-0000-0000-0000-00000000000c' from ids where k = 'p1';
insert into public.post_moderation (post_id, action, moderator) select v, 'staff_pick', '00000000-0000-0000-0000-00000000000c' from ids where k = 'p1';
select pg_temp.expect((select count(*) = 1 from public.audit_log where action = 'post.approve'), 'approval audited');
delete from public.audit_log; -- no delete policy: RLS filters this to zero rows
select pg_temp.expect((select count(*) = 1 from public.audit_log where action = 'post.approve'), 'audit rows survive a delete attempt');
select pg_temp.expect_error($$insert into public.user_roles (user_id, role, granted_by) values ('00000000-0000-0000-0000-00000000000b', 'editor', '00000000-0000-0000-0000-00000000000c')$$, 'moderator granting roles');

select pg_temp.as_user('00000000-0000-0000-0000-00000000000b');
select pg_temp.expect((select count(*) = 1 from public.community_posts where caption = 'Dawn session' and status = 'approved'), 'approved post visible to others');
insert into public.post_reactions (post_id, user_id) select v, '00000000-0000-0000-0000-00000000000b' from ids where k = 'p1';
select pg_temp.expect((select stoked_count = 1 from public.community_posts where caption = 'Dawn session'), 'STOKED counted by trigger');

select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
select pg_temp.expect((select coalesce(sum(points), 0) = 50 from public.points_ledger), 'author earned 50 points once');
select pg_temp.expect_error($$select public.redeem_reward('r-drink')$$, 'redeeming without enough points');
select pg_temp.expect_error($$update public.community_posts set staff_pick = false where caption = 'Dawn session'$$, 'author editing protected fields');
update public.community_posts set caption = 'Dawn session (edited)' where caption = 'Dawn session';
select pg_temp.expect((select status = 'pending' from public.community_posts where caption = 'Dawn session (edited)'), 'editing a live post sends it back to review');

-- 5. Under-18 protections.
select pg_temp.as_user('00000000-0000-0000-0000-00000000000d');
insert into public.community_posts (author, kind, caption, region, rights_confirmed_at) values ('00000000-0000-0000-0000-00000000000d', 'photo', 'Grom clip', 'Laguna', now());
reset role;
insert into public.post_moderation (post_id, action, moderator) select id, 'approve', '00000000-0000-0000-0000-00000000000c' from public.community_posts where caption = 'Grom clip';
select pg_temp.expect((select region is null and author_is_minor from public.community_posts where caption = 'Grom clip'), 'minor post has no region and is flagged');
select pg_temp.as_user('00000000-0000-0000-0000-00000000000b');
select pg_temp.expect_error($$insert into public.comments (post_id, author, body) select id, '00000000-0000-0000-0000-00000000000b', 'hey' from public.community_posts where caption = 'Grom clip'$$, 'commenting on a minor''s post');
select pg_temp.expect((select count(*) = 0 from public.public_profiles where handle = 'kid' and hometown is not null), 'minor hometown never public');

reset role;
select public.award_points('00000000-0000-0000-0000-00000000000d', 'test:grant', 6000, 'Test grant');
select pg_temp.as_user('00000000-0000-0000-0000-00000000000d');
select pg_temp.expect_error($$select public.redeem_reward('r-meetup')$$, 'minor redeeming an adults-only reward');
select pg_temp.expect((select public.redeem_reward('r-drink') like 'SUR-%'), 'minor can redeem a drink');
select pg_temp.expect((select sum(points) = 6000 + 50 - 1200 from public.points_ledger), 'redemption debited once');
select pg_temp.as_user('00000000-0000-0000-0000-00000000000b');

-- 6. Orders: clients can only create sandbox orders.
select pg_temp.expect_error($$insert into public.cafe_orders (number, user_id, location_slug, fulfillment, subtotal_cents, tax_cents, total_cents, mode) values ('X1', '00000000-0000-0000-0000-00000000000b', 'sc', 'pickup', 500, 40, 540, 'live')$$, 'client creating a live order');
insert into public.cafe_orders (number, user_id, location_slug, fulfillment, subtotal_cents, tax_cents, total_cents) values ('X2', '00000000-0000-0000-0000-00000000000b', 'sc', 'pickup', 500, 40, 540);
update public.cafe_orders set status = 'completed' where number = 'X2';
select pg_temp.expect((select status = 'received' from public.cafe_orders where number = 'X2'), 'member cannot mark own order complete');

-- 7. Events: capacity, waitlist and promotion are server-side.
insert into public.event_registrations (event_slug, user_id, status) values ('tiny', '00000000-0000-0000-0000-00000000000b', 'registered');
select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
insert into public.event_registrations (event_slug, user_id, status) values ('tiny', '00000000-0000-0000-0000-00000000000a', 'registered');
select pg_temp.expect((select status = 'waitlist' from public.event_registrations where user_id = '00000000-0000-0000-0000-00000000000a'), 'second RSVP waitlisted at capacity 1');
select pg_temp.as_user('00000000-0000-0000-0000-00000000000b');
delete from public.event_registrations where event_slug = 'tiny';
select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
select pg_temp.expect((select status = 'registered' from public.event_registrations where user_id = '00000000-0000-0000-0000-00000000000a'), 'waitlist promoted on cancel');

-- 8. Super Admin cannot be granted through the API, even by a Super Admin.
select pg_temp.as_user('00000000-0000-0000-0000-00000000000e');
select pg_temp.expect_error($$insert into public.user_roles (user_id, role, granted_by) values ('00000000-0000-0000-0000-00000000000b', 'super_admin', '00000000-0000-0000-0000-00000000000e')$$, 'granting super_admin via API');
insert into public.user_roles (user_id, role, granted_by) values ('00000000-0000-0000-0000-00000000000b', 'editor', '00000000-0000-0000-0000-00000000000e');
select pg_temp.expect((select count(*) = 1 from public.audit_log where action = 'roles.assign' and target = '00000000-0000-0000-0000-00000000000b' and note = 'editor'), 'role grant audited');

-- 9. Anonymous visitors see only approved public posts.
reset role;
select set_config('request.jwt.claims', '', true), set_config('request.jwt.claim.sub', '', true);
set local role anon;
select pg_temp.expect((select count(*) = 1 from public.community_posts), 'anon sees only the approved public post');

reset role;
select pg_temp.expect_error($$delete from public.audit_log$$, 'audit log immutable even for the table owner');

do $$ begin raise notice 'ALL RLS CHECKS PASSED'; end $$;
rollback;
