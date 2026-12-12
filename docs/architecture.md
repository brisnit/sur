# Architecture

## Stack

| Layer | Choice | Why |
|---|---|---|
| Framework | Next.js 16 (App Router, Turbopack, `cacheComponents`) | Partial prerendering keeps editorial pages static and streams the personal parts |
| UI | React 19, Tailwind CSS v4, Framer Motion, Radix-free hand-built primitives | Full control of motion and markup; small bundle |
| Forms | React Hook Form + Zod | The same schemas validate client input and API bodies |
| Data (demo) | Typed content modules in `src/content/*` plus an on-device store (`src/lib/store.ts`) | Every journey works offline with no credentials |
| Data (production) | Supabase Postgres + RLS + Storage (`supabase/`) | Permissions enforced in the database, not only in the UI |
| Commerce | Square (café), Shopify Storefront (retail), via adapters in `src/lib/integrations/` | Matches the stack Sur already runs |
| PWA | `app/manifest.ts`, `public/sw.js` | Installable; offline shell and cached pages |
| Tests | Vitest, Playwright, axe-core, a SQL RLS suite | See [progress.md](progress.md) |

## Folder map

```
src/
  app/
    (site)/          public and member routes, sharing AppShell (nav, tab bar, order strip, search)
    admin/           staff console: login/ and (console)/ pages, each wrapped in a server Guard
    api/             admin/session, admin/moderation, admin/ops, conditions, health
    design-system/   live token and component reference (dev only)
    offline/         service-worker fallback
  components/        by domain: watch, video, athletes, order, shop, community, events, club, admin…
  content/           typed demo content: watch, athletes, products, menu, events, community, places, club, stories, media
  lib/
    store.ts         demo store (useSyncExternalStore + localStorage)
    roles.ts         role → permission matrix (mirrors public.role_permissions)
    visibility.ts    who may see a community post
    pricing.ts, rewards.ts, finder.ts, feeds.ts, hours.ts, ics.ts, search.ts
    server/          session.ts (HMAC cookie), staff.ts (requireStaff, sameOrigin), guard.tsx
    integrations/    status.ts, square.ts, shopify.ts
    supabase/        browser and server clients (inactive until configured)
  proxy.ts           first gate for /admin and /api/admin
supabase/            migrations, seed.sql, tests/rls.sql
tests/               unit/ (Vitest) and e2e/ (Playwright)
```

## Rendering model

- Editorial routes (home, watch, athletes, journal, shop, sports, events, locations) are prerendered. Content comes from `src/content`, so they're static and fast.
- Anything that reads the clock or cookies sits inside `<Suspense>` with a skeleton, as Cache Components requires. Client components read time through `useNow()` (`src/lib/clock.ts`), so the server and the first client render agree.
- Detail pages are generated from content IDs with `generateStaticParams`. Unknown slugs return `notFound()`.
- The admin console is fully dynamic. `currentStaff()` calls `connection()` and verifies the cookie on every request.

## Security layers

1. **`src/proxy.ts`** runs for `/admin/*` and `/api/admin/*`. A missing or forged session redirects (pages) or returns 401 (APIs). Sessions without `admin.access` are refused.
2. **The server `Guard`** on every console page checks that page's permission and renders a "not part of your role" panel server-side. The client never receives a capability it lacks.
3. **API routes** call `requireStaff(req, permission)` (401/403), reject cross-site requests (`sameOrigin`), validate with Zod, and apply business rules (a note is required to reject; you can't feature an unapproved post; you can't grant super_admin).
4. **The database** (production): RLS on every table, permission checks in SECURITY DEFINER helpers, triggers that force new posts to `pending`, protect moderation fields, cap reward points and write an immutable audit log. See [database.md](database.md).

Staff sessions are an HMAC-SHA256 signed cookie (`sur_staff`; HttpOnly, SameSite=Lax, Secure in production, 8 hours). Demo sign-in uses a shared passcode and is **disabled when `NEXT_PUBLIC_DEMO_MODE` is not `true`**. In production, staff sign in with Supabase Auth, and roles come from `user_roles`.

## Demo store ↔ backend mapping

The demo store is deliberately shaped like the database so the switch-over replaces implementation, not UI.

| Store slice / action | Supabase table / function | Notes |
|---|---|---|
| `saved` / `toggleSave` | `saved_items` | Owner-only RLS |
| `progress` / `saveProgress` | `watch_progress` | Upsert per (user, video) |
| `cart`, `placeShopOrder` | Shopify cart → `shop_orders` (webhook mirror) | Sandbox confirmations today |
| `bag`, `placeCafeOrder` | Square Orders → `cafe_orders` | `mode` column is `sandbox` or `live` and is checked |
| `favorites` | `favorite_orders` | |
| `registrations` / `register` | `event_registrations` + `registrations_guard` | Capacity, waitlist, 18+ rules in SQL |
| `posts` / `submitPost` | `community_posts` + `posts_guard` | Always inserted as `pending` |
| `applyModeration` | `post_moderation` + `apply_moderation` trigger | Called only after the server authorizes |
| `ledger` / `awardPoints` | `points_ledger` via `award_points()` | Unique (user, key) prevents double claims; weekly cap |
| `redeemReward` | `redeem_reward()` | Atomic balance check |
| `stamps` | `member_stamps` via `grant_stamp()` | |
| `ops` / `applyOp` | `events.rsvp_closed`, `locations.ordering_paused`, `rewards.available`, `campaigns.live`, `profiles.suspended_at`, `user_roles` | Every op writes `audit_log` |

## Service worker

`public/sw.js` uses cache-first for hashed static assets, icons and photos, and network-first for page navigations with `/offline` as the fallback. It **never** caches `/api`, `/admin`, bag, checkout, order tracking or video, so personal and transactional data is never served stale.
