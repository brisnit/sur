-- Sur — core schema
-- Every table that holds member or staff data has RLS enabled in 20261211000002_policies.sql.
-- Money is stored in integer cents. Times are timestamptz. Locations are general regions only:
-- no table stores coordinates for member content.

create extension if not exists pgcrypto;
create extension if not exists citext;

-- ————— enums —————
create type public.app_role as enum ('super_admin', 'administrator', 'editor', 'community_moderator', 'cafe_manager', 'athlete', 'member');
create type public.post_status as enum ('draft', 'pending', 'changes_requested', 'approved', 'rejected', 'removed');
create type public.post_visibility as enum ('public', 'followers', 'private');
create type public.post_kind as enum ('photo', 'video', 'collection', 'story');
create type public.order_status as enum ('received', 'preparing', 'ready', 'completed', 'out_for_delivery', 'delivered', 'cancelled');
create type public.fulfillment as enum ('pickup', 'scheduled', 'delivery');
create type public.payment_mode as enum ('sandbox', 'live');
create type public.registration_status as enum ('registered', 'waitlist', 'cancelled');
create type public.subscription_status as enum ('active', 'paused', 'cancelled');
create type public.report_status as enum ('open', 'resolved');
create type public.content_status as enum ('draft', 'scheduled', 'published', 'archived');

-- ————— people —————
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  handle citext unique not null check (handle ~ '^[a-z0-9._-]{2,30}$'),
  display_name text not null check (char_length(display_name) between 1 and 60),
  hometown text check (char_length(hometown) <= 60),
  bio text check (char_length(bio) <= 280),
  avatar_path text,
  interests text[] not null default '{}',
  favorite_location text,
  favorite_product text,
  birth_year smallint check (birth_year between 1900 and 2100),
  -- Derived on write from birth_year; drives the younger-member protections.
  is_minor boolean not null default false,
  guardian_consent_at timestamptz,
  public_fields jsonb not null default '{"hometown":true,"interests":true,"favoriteCafe":true,"favoriteDrink":true,"clips":true,"following":false}',
  notification_prefs jsonb not null default '{"orders":true,"events":true,"community":true,"drops":true,"films":false}',
  onboarded_at timestamptz,
  suspended_at timestamptz,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.role_permissions (
  role public.app_role not null,
  permission text not null,
  primary key (role, permission)
);

create table public.user_roles (
  user_id uuid not null references public.profiles (id) on delete cascade,
  role public.app_role not null,
  location_slug text, -- café managers are scoped to one café
  granted_by uuid references public.profiles (id),
  granted_at timestamptz not null default now(),
  primary key (user_id, role)
);

create table public.follows (
  follower uuid not null references public.profiles (id) on delete cascade,
  target_kind text not null check (target_kind in ('member', 'athlete', 'sport', 'series', 'location')),
  target text not null,
  created_at timestamptz not null default now(),
  primary key (follower, target_kind, target)
);

create table public.blocks (
  blocker uuid not null references public.profiles (id) on delete cascade,
  blocked uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker, blocked),
  check (blocker <> blocked)
);

create table public.saved_items (
  user_id uuid not null references public.profiles (id) on delete cascade,
  item_key text not null check (item_key ~ '^[a-z]+:[a-z0-9._-]+$'),
  created_at timestamptz not null default now(),
  primary key (user_id, item_key)
);

-- ————— editorial content —————
create table public.sports (
  slug text primary key,
  name text not null,
  sort smallint not null default 0
);

create table public.athletes (
  slug text primary key,
  name text not null,
  sport text not null references public.sports (slug),
  bio text[] not null default '{}',
  portrait_path text,
  -- Demo athletes are fictional. A real athlete can only be published with a verified partnership.
  fictional boolean not null default true,
  status public.content_status not null default 'draft',
  profile_id uuid references public.profiles (id),
  ritual_order jsonb,
  created_at timestamptz not null default now()
);

create table public.athlete_partnerships (
  id uuid primary key default gen_random_uuid(),
  athlete_slug text not null references public.athletes (slug) on delete cascade,
  contract_ref text not null,
  scope text[] not null default '{}', -- e.g. {'quotes','product_association','orders'}
  verified_by uuid references public.profiles (id),
  verified_at timestamptz,
  expires_at date,
  created_at timestamptz not null default now()
);

create table public.media_assets (
  id uuid primary key default gen_random_uuid(),
  path text not null unique,
  kind text not null check (kind in ('photo', 'video', 'audio', 'caption')),
  author text not null,
  license text not null,
  license_url text,
  source_url text,
  alt text,
  width int,
  height int,
  created_at timestamptz not null default now()
);

create table public.series (
  slug text primary key,
  title text not null,
  dek text,
  status public.content_status not null default 'draft'
);

create table public.videos (
  slug text primary key,
  kind text not null check (kind in ('film', 'short')),
  title text not null,
  dek text,
  description text,
  series_slug text references public.series (slug),
  episode smallint,
  sport text references public.sports (slug),
  poster_id uuid references public.media_assets (id),
  provider text not null check (provider in ('local', 'stills', 'mux', 'cloudflare')),
  playback_id text,
  duration_seconds int not null check (duration_seconds >= 0),
  captions_path text,
  chapters jsonb not null default '[]',
  status public.content_status not null default 'draft',
  published_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.stories (
  slug text primary key,
  title text not null,
  dek text,
  category text not null,
  author text not null,
  body jsonb not null default '[]',
  hero_id uuid references public.media_assets (id),
  status public.content_status not null default 'draft',
  published_at timestamptz,
  created_at timestamptz not null default now()
);

-- ————— cafés & commerce —————
create table public.locations (
  slug text primary key,
  name text not null,
  kind text not null check (kind in ('cafe', 'partner')),
  address text not null,
  city text not null,
  region text not null,
  hours jsonb not null,
  -- Business addresses are public; coordinates here are for cafés only, never member content.
  lat numeric(8, 5),
  lng numeric(8, 5),
  square_location_id text,
  pickup_minutes smallint not null default 6,
  delivery boolean not null default false,
  ordering_paused boolean not null default false,
  notice text check (char_length(notice) <= 120),
  verified_at date
);

create table public.menu_items (
  id text primary key,
  name text not null,
  category text not null,
  base_price_cents int not null check (base_price_cents >= 0),
  modifier_groups text[] not null default '{}',
  square_item_id text,
  active boolean not null default true
);

create table public.menu_availability (
  location_slug text not null references public.locations (slug) on delete cascade,
  menu_item_id text not null references public.menu_items (id) on delete cascade,
  available boolean not null default true,
  primary key (location_slug, menu_item_id)
);

create table public.products (
  slug text primary key,
  name text not null,
  category text not null,
  price_cents int not null check (price_cents >= 0),
  shopify_product_id text,
  subscribable boolean not null default false,
  status public.content_status not null default 'draft'
);

create table public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_slug text not null references public.products (slug) on delete cascade,
  label text not null,
  price_cents int check (price_cents >= 0),
  in_stock boolean not null default true,
  shopify_variant_id text,
  unique (product_slug, label)
);

create table public.cafe_orders (
  id uuid primary key default gen_random_uuid(),
  number text unique not null,
  user_id uuid references public.profiles (id) on delete set null,
  guest_name text,
  guest_phone text,
  location_slug text not null references public.locations (slug),
  fulfillment public.fulfillment not null,
  scheduled_for timestamptz,
  delivery_address text,
  subtotal_cents int not null check (subtotal_cents >= 0),
  tax_cents int not null check (tax_cents >= 0),
  tip_cents int not null default 0 check (tip_cents >= 0),
  discount_cents int not null default 0 check (discount_cents >= 0),
  total_cents int not null check (total_cents >= 0),
  status public.order_status not null default 'received',
  -- 'live' requires a Square payment id; sandbox orders are never shown as real.
  mode public.payment_mode not null default 'sandbox',
  square_order_id text,
  square_payment_id text,
  idempotency_key uuid unique not null default gen_random_uuid(),
  placed_at timestamptz not null default now(),
  check (user_id is not null or (guest_name is not null and guest_phone is not null)),
  check (mode = 'sandbox' or square_payment_id is not null),
  check (fulfillment <> 'scheduled' or scheduled_for is not null),
  check (fulfillment <> 'delivery' or delivery_address is not null)
);

create table public.cafe_order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.cafe_orders (id) on delete cascade,
  menu_item_id text not null references public.menu_items (id),
  selection jsonb not null,
  quantity smallint not null check (quantity between 1 and 20),
  unit_price_cents int not null check (unit_price_cents >= 0)
);

create table public.favorite_orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  name text not null check (char_length(name) <= 40),
  selection jsonb not null,
  created_at timestamptz not null default now()
);

create table public.shop_orders (
  id uuid primary key default gen_random_uuid(),
  number text unique not null,
  user_id uuid references public.profiles (id) on delete set null,
  email citext not null,
  shipping jsonb not null,
  subtotal_cents int not null,
  shipping_cents int not null default 0,
  tax_cents int not null default 0,
  discount_cents int not null default 0,
  total_cents int not null,
  mode public.payment_mode not null default 'sandbox',
  shopify_order_id text,
  placed_at timestamptz not null default now(),
  check (mode = 'sandbox' or shopify_order_id is not null)
);

create table public.shop_order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.shop_orders (id) on delete cascade,
  product_slug text not null references public.products (slug),
  variant text not null,
  quantity smallint not null check (quantity between 1 and 50),
  unit_price_cents int not null
);

create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  product_slug text not null references public.products (slug),
  bag_size text not null,
  grind text not null,
  quantity smallint not null default 1 check (quantity between 1 and 10),
  frequency_weeks smallint not null check (frequency_weeks in (2, 3, 4, 6)),
  next_shipment date not null,
  status public.subscription_status not null default 'active',
  price_cents int not null,
  shopify_subscription_id text,
  created_at timestamptz not null default now()
);

-- ————— community —————
create table public.challenges (
  slug text primary key,
  title text not null,
  description text not null,
  safety text not null,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  reward_points int not null default 0 check (reward_points >= 0),
  adults_only boolean not null default false,
  status public.content_status not null default 'draft',
  check (ends_at > starts_at)
);

create table public.community_posts (
  id uuid primary key default gen_random_uuid(),
  author uuid not null references public.profiles (id) on delete cascade,
  kind public.post_kind not null,
  caption text not null check (char_length(caption) between 1 and 500),
  story text check (char_length(story) <= 4000),
  sport text references public.sports (slug),
  -- General region only ("North County San Diego"). The app strips coordinates before insert and a
  -- check below rejects anything that looks like a lat/lng pair or a map link.
  region text check (char_length(region) <= 48 and region !~ '-?\d{1,3}\.\d{3,}' and region !~* 'https?://'),
  challenge_slug text references public.challenges (slug),
  credit text check (char_length(credit) <= 80),
  tagged uuid[] not null default '{}',
  visibility public.post_visibility not null default 'public',
  status public.post_status not null default 'pending',
  rights_confirmed_at timestamptz not null,
  author_is_minor boolean not null default false,
  recognition text,
  staff_pick boolean not null default false,
  stoked_count int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  published_at timestamptz
);

create table public.post_media (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.community_posts (id) on delete cascade,
  storage_path text not null,
  kind text not null check (kind in ('photo', 'video')),
  width int,
  height int,
  -- Set by the upload pipeline after EXIF/GPS has been stripped server-side.
  metadata_stripped boolean not null default false,
  sort smallint not null default 0
);

create table public.post_moderation (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.community_posts (id) on delete cascade,
  action text not null check (action in ('approve', 'request_changes', 'reject', 'remove', 'restore', 'recognize', 'staff_pick')),
  note text check (char_length(note) <= 280),
  recognition text,
  moderator uuid not null references public.profiles (id),
  created_at timestamptz not null default now(),
  check (action not in ('request_changes', 'reject', 'remove') or note is not null)
);

create table public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.community_posts (id) on delete cascade,
  author uuid not null references public.profiles (id) on delete cascade,
  parent_id uuid references public.comments (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 500),
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.post_reactions (
  post_id uuid not null references public.community_posts (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null default 'stoked' check (kind = 'stoked'),
  created_at timestamptz not null default now(),
  primary key (post_id, user_id, kind)
);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter uuid not null references public.profiles (id) on delete cascade,
  post_id uuid references public.community_posts (id) on delete cascade,
  comment_id uuid references public.comments (id) on delete cascade,
  reason text not null check (char_length(reason) <= 200),
  status public.report_status not null default 'open',
  resolution text,
  resolved_by uuid references public.profiles (id),
  created_at timestamptz not null default now(),
  resolved_at timestamptz,
  check (post_id is not null or comment_id is not null),
  unique (reporter, post_id)
);

create table public.challenge_entries (
  challenge_slug text not null references public.challenges (slug) on delete cascade,
  post_id uuid not null references public.community_posts (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (challenge_slug, user_id) -- one entry per member per challenge
);

-- ————— events —————
create table public.events (
  slug text primary key,
  title text not null,
  kind text not null,
  description text[] not null default '{}',
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  location_slug text references public.locations (slug),
  venue text not null,
  address text not null,
  capacity int not null check (capacity > 0),
  points int not null default 100 check (points >= 0),
  stamp_id text,
  price_label text not null default 'Free',
  min_age smallint,
  rsvp_closed boolean not null default false,
  status public.content_status not null default 'draft',
  check (ends_at > starts_at)
);

create table public.event_registrations (
  event_slug text not null references public.events (slug) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  status public.registration_status not null,
  checked_in_at timestamptz,
  checked_in_by uuid references public.profiles (id),
  created_at timestamptz not null default now(),
  primary key (event_slug, user_id)
);

-- ————— Ritual Club —————
create table public.reward_rules (
  key text primary key, -- e.g. 'cafe_points_per_dollar'
  value numeric not null,
  status text not null default 'proposed' check (status in ('proposed', 'approved')),
  approved_by uuid references public.profiles (id),
  approved_at timestamptz,
  note text
);

create table public.rewards (
  id text primary key,
  title text not null,
  cost int not null check (cost > 0),
  kind text not null check (kind in ('cafe', 'shop', 'access')),
  adults_only boolean not null default false,
  available boolean not null default true,
  status text not null default 'proposed' check (status in ('proposed', 'approved'))
);

create table public.points_ledger (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  -- Idempotency key: 'order:<id>', 'event:<slug>', 'post:<id>', 'cafe:<slug>', 'redeem:<id>:<n>'.
  key text not null,
  points int not null check (points <> 0),
  reason text not null,
  created_at timestamptz not null default now(),
  unique (user_id, key)
);

create table public.redemptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  reward_id text not null references public.rewards (id),
  code text unique not null,
  ledger_id uuid not null references public.points_ledger (id),
  used_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.stamps (
  id text primary key,
  title text not null,
  kind text not null check (kind in ('cafe', 'event', 'adventure', 'challenge')),
  ref text
);

create table public.member_stamps (
  user_id uuid not null references public.profiles (id) on delete cascade,
  stamp_id text not null references public.stamps (id),
  created_at timestamptz not null default now(),
  primary key (user_id, stamp_id)
);

-- ————— engagement —————
create table public.watch_progress (
  user_id uuid not null references public.profiles (id) on delete cascade,
  video_slug text not null references public.videos (slug) on delete cascade,
  position_seconds int not null default 0,
  completed boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, video_slug)
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text not null,
  body text,
  href text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.campaigns (
  id text primary key,
  title text not null,
  body text not null,
  href text not null,
  channel text not null check (channel in ('home banner', 'push', 'email')),
  audience jsonb not null default '{}',
  live boolean not null default false,
  starts_at timestamptz,
  ends_at timestamptz
);

-- ————— accountability —————
create table public.audit_log (
  id bigint generated always as identity primary key,
  actor uuid references public.profiles (id),
  actor_role public.app_role,
  action text not null,
  target text not null,
  note text,
  created_at timestamptz not null default now()
);

-- ————— indexes —————
create index community_posts_feed_idx on public.community_posts (status, visibility, created_at desc);
create index community_posts_author_idx on public.community_posts (author, created_at desc);
create index community_posts_sport_idx on public.community_posts (sport) where status = 'approved';
create index community_posts_pending_idx on public.community_posts (created_at) where status = 'pending';
create index comments_post_idx on public.comments (post_id, created_at);
create index reports_open_idx on public.reports (created_at) where status = 'open';
create index cafe_orders_user_idx on public.cafe_orders (user_id, placed_at desc);
create index cafe_orders_location_idx on public.cafe_orders (location_slug, status, placed_at desc);
create index shop_orders_user_idx on public.shop_orders (user_id, placed_at desc);
create index points_ledger_user_idx on public.points_ledger (user_id, created_at desc);
create index event_registrations_user_idx on public.event_registrations (user_id);
create index notifications_user_idx on public.notifications (user_id, created_at desc) where read_at is null;
create index audit_log_created_idx on public.audit_log (created_at desc);
create index videos_published_idx on public.videos (published_at desc) where status = 'published';
