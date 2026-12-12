-- Sur — seed data (reference tables only; no member data).
-- role_permissions mirrors src/lib/roles.ts (a unit test keeps them in sync).

insert into public.role_permissions (role, permission) values
  ('super_admin', 'admin.access'),
  ('super_admin', 'content.edit'),
  ('super_admin', 'content.publish'),
  ('super_admin', 'community.moderate'),
  ('super_admin', 'community.feature'),
  ('super_admin', 'accounts.suspend'),
  ('super_admin', 'events.manage'),
  ('super_admin', 'cafes.edit'),
  ('super_admin', 'rewards.configure'),
  ('super_admin', 'campaigns.manage'),
  ('super_admin', 'audit.read'),
  ('super_admin', 'roles.assign'),
  ('administrator', 'admin.access'),
  ('administrator', 'content.edit'),
  ('administrator', 'content.publish'),
  ('administrator', 'community.moderate'),
  ('administrator', 'community.feature'),
  ('administrator', 'accounts.suspend'),
  ('administrator', 'events.manage'),
  ('administrator', 'cafes.edit'),
  ('administrator', 'rewards.configure'),
  ('administrator', 'campaigns.manage'),
  ('administrator', 'audit.read'),
  ('editor', 'admin.access'),
  ('editor', 'content.edit'),
  ('editor', 'content.publish'),
  ('editor', 'community.feature'),
  ('editor', 'events.manage'),
  ('editor', 'campaigns.manage'),
  ('community_moderator', 'admin.access'),
  ('community_moderator', 'community.moderate'),
  ('community_moderator', 'community.feature'),
  ('community_moderator', 'accounts.suspend'),
  ('community_moderator', 'audit.read'),
  ('cafe_manager', 'admin.access'),
  ('cafe_manager', 'cafes.edit'),
  ('cafe_manager', 'events.manage')
on conflict do nothing;

insert into public.sports (slug, name, sort) values
  ('surf', 'Surf', 0),
  ('skate', 'Skate', 1),
  ('bmx', 'BMX', 2),
  ('moto', 'Moto', 3),
  ('snow', 'Snow', 4),
  ('mtb', 'Mountain Bike', 5),
  ('travel', 'Travel', 6),
  ('coffee', 'Coffee Culture', 7),
  ('photography', 'Photography', 8),
  ('outdoor', 'Outdoor', 9)
on conflict do nothing;

-- All values are PROPOSED until approved by Sur (status = 'proposed').
insert into public.reward_rules (key, value, status) values
  ('cafe_points_per_dollar', 10, 'proposed'),
  ('shop_points_per_dollar', 5, 'proposed'),
  ('subscription_bonus', 250, 'proposed'),
  ('first_visit_bonus', 150, 'proposed'),
  ('approved_post_points', 50, 'proposed'),
  ('max_approved_post_rewards_per_week', 3, 'proposed'),
  ('event_attendance_default', 100, 'proposed')
on conflict do nothing;

insert into public.rewards (id, title, cost, kind, adults_only, status) values
  ('r-drink', 'Any drink, on us', 1200, 'cafe', false, 'proposed'),
  ('r-pastry', 'Pastry pairing', 600, 'cafe', false, 'proposed'),
  ('r-merch10', '15% off merch', 1500, 'shop', false, 'proposed'),
  ('r-early', 'Early access: next drop', 2000, 'access', false, 'proposed'),
  ('r-screening', 'Member screening seat', 2500, 'access', false, 'proposed'),
  ('r-meetup', 'Athlete meetup', 5000, 'access', true, 'proposed')
on conflict do nothing;

insert into public.stamps (id, title, kind, ref) values
  ('stamp-cafe-san-clemente', 'San Clemente', 'cafe', 'san-clemente'),
  ('stamp-cafe-bashams', 'Bashams', 'cafe', 'bashams'),
  ('stamp-cafe-laguna-beach', 'Laguna Beach', 'cafe', 'laguna-beach'),
  ('stamp-cafe-huntington-beach', 'Huntington Beach', 'cafe', 'huntington-beach'),
  ('stamp-cafe-ob-beans', 'Ocean Beach', 'cafe', 'ob-beans'),
  ('stamp-paddle-out', 'Dawn Paddle Out', 'event', 'dawn-patrol-paddle-out'),
  ('stamp-film-night', 'Film Night', 'event', 'film-night-cold-water'),
  ('stamp-cupping', 'Cupping 101', 'event', 'cupping-101'),
  ('stamp-cleanup', 'Cleanup Crew', 'event', 'beach-cleanup-hb'),
  ('stamp-skate-jam', 'OB Skate Jam', 'event', 'ob-skate-jam'),
  ('stamp-bmx-clinic', 'BMX Clinic', 'event', 'girls-bmx-clinic'),
  ('stamp-watch-party', 'Watch Party', 'event', 'pacific-coast-pro-watch-party'),
  ('stamp-winter-drop', 'Winter Drop', 'event', 'winter-drop-launch'),
  ('stamp-thirty-days', 'Thirty Days', 'challenge', 'thirty-days-outside'),
  ('stamp-dawn-challenge', 'Dawn Patrol', 'challenge', 'dawn-patrol-challenge'),
  ('stamp-first-wave', 'First Wave', 'challenge', 'your-first-wave')
on conflict do nothing;
