# Sur — The Ritual of Adventure

A mobile-first progressive web app for **Sur Coffee**: original films, athletes, a moderated community, café ordering, a coffee and apparel shop, events, local conditions and a loyalty program, all in one place.

> **This is a concept and demonstration build.** Athletes, member posts, events, café menu prices, rewards and partnerships are fictional or proposed and are labeled that way in the UI. Checkout is a clearly marked **sandbox**: no café receives an order and no card is charged. See [What's real](#whats-real-and-whats-demo).

| | |
|---|---|
| Stack | Next.js 16 (App Router, Cache Components) · React 19 · TypeScript · Tailwind CSS v4 · Motion · Zod + React Hook Form · Supabase (schema + RLS) |
| Tests | Vitest (51 unit) · Playwright (9 user journeys × desktop/mobile) · axe WCAG 2.2 AA (25 pages × 2 viewports) · SQL RLS suite (33 checks) |
| Routes | 51 pages, staff portal at `/admin`, PWA with offline fallback |

## Quick start

```bash
npm install
npm run dev            # http://localhost:3000
```

No environment variables are needed. With none set, the app runs in **demo mode**: data lives on your device (localStorage), checkout is sandboxed, and conditions are labeled sample data.

**Staff portal:** open `/admin/login`, pick any staff role and enter the demo passcode `sur-demo`. Try the same task under different roles to see the permissions change.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build / serve |
| `npm run typecheck` | Generates route types (`next typegen`), then `tsc --noEmit` |
| `npm run lint` | ESLint (Next core-web-vitals + TypeScript + React Compiler rules) |
| `npm test` | Vitest unit tests: pricing, rewards, feeds, visibility, sessions, admin API permissions, calendar export, seed sync |
| `npm run test:e2e` | Playwright: the 9 user journeys and axe accessibility checks, desktop and mobile. Set `PLAYWRIGHT_BASE_URL` to test a running server; otherwise it starts `npm start` (build first) |
| `npm run test:screens` | Captures every key page at 375, 390, 430, 768, 1024, 1440 and 1920 px into `screenshots/` |
| `npm run test:db` | Applies `supabase/migrations` + seed to a throwaway Supabase Postgres container and runs the RLS tests (needs Docker) |
| `npm run check` | typecheck + lint + unit tests + build |

## What's in the app

- **Home.** A cinematic hero, then sixteen sections: the morning ritual, a featured film, Lineup highlights, the coffee of the week, events, challenges and more.
- **Sur TV** (`/watch`):
  - 13 films in 7 series, with a custom player: chapters, captions, keyboard shortcuts, resume-where-you-left-off, and pause when offscreen.
  - 20 vertical shorts.
- **Athletes**: 8 profiles, all fictional and labeled. Each has "Drink what they drink", which puts their usual order into the café cart in one tap.
- **The Lineup**, the community feed:
  - 7 feeds: For You, Following, Local, Trending, Latest, Staff Picks, Featured.
  - Reactions (STOKED), comments, reports and blocks.
  - A 13-step upload flow that strips photo location data and warns about exact spot names.
  - Challenges with entries and results.
  - Nothing goes public until a moderator approves it.
- **Order**:
  - Pickup, scheduled pickup or delivery.
  - Drink customizer with live pricing, favorites and one-tap reorder.
  - Guest checkout, tips, promo codes and reward redemption.
  - Animated order tracking, plus an active-order pill that follows you around the app.
- **Shop, "Sur Supply"**:
  - 23 products. 15 are listed on surcoffee.com; the rest are labeled concepts.
  - A coffee finder that explains why it picked each coffee.
  - Subscriptions you can pause, skip or cancel.
  - A shipping bag kept separate from café orders.
- **Explore and cafés**:
  - Stylized coast map, or Mapbox if a token is set, with a list fallback and a "near me" sort that never leaves your device.
  - Conditions from Open-Meteo, or labeled sample data.
  - The 5 cafés, checked against surcoffee.com on 2026-12-11.
- **Events**: list and calendar views, RSVP with capacity and waitlist, `.ics` and Google Calendar export, check-in for passport stamps, recaps.
- **Ritual Club**, the loyalty program:
  - Member QR card, tier progress, a 16-stamp passport and rewards.
  - Every earn rule and reward value is labeled *proposed*.
  - Points are idempotent and capped to prevent farming.
- **My Sur**:
  - Profile, orders, subscriptions and saved items.
  - Notifications and onboarding.
  - Privacy controls, data export, and account deletion.
  - Protections for members under 18.
- **Staff portal** (`/admin`):
  - Moderation, reports, content licensing, events, café operations, rewards, campaigns, roles, and the audit log.
  - Roles are enforced by `proxy.ts`, again on every page and API route, and a third time by database RLS.
- **PWA**: installable manifest, maskable icons, and a service worker with an offline page. Pages you've visited still work offline.

## What's real and what's demo

| Area | Status |
|---|---|
| Café names, addresses, hours | Checked against surcoffee.com on 2026-12-11 (Laguna Beach opening status was inconsistent on the site; flagged in the UI) |
| Coffee names, tasting notes, prices | 15 products as listed on surcoffee.com; 8 concept products labeled "Concept" |
| Café menu and prices | Illustrative. Sur doesn't publish its café menu; production syncs from Square Catalog |
| Athletes, members, posts, events | Fictional demonstration content, labeled throughout |
| Photos and footage | Openly licensed (CC0/CC BY/CC BY-SA/public domain) from Wikimedia Commons, credited at `/credits` and in `public/media/ATTRIBUTION.md` |
| Checkout and payments | Sandbox only. Square and Shopify adapters exist but are **not verified** |
| Conditions | Sample data by default; Open-Meteo adapter **tested working** (`CONDITIONS_PROVIDER=open-meteo`) |
| Database | Schema + RLS **verified** against Supabase Postgres 17 by `npm run test:db`; the UI still uses the on-device demo store |
| Staff auth | Demo passcode + HMAC-signed cookie. Production uses Supabase Auth (see `docs/admin-guide.md`) |

## Documentation

- [Brand strategy and research](docs/brand-strategy.md)
- [Design system](docs/design-system.md). The live reference is `/design-system` in development
- [Architecture](docs/architecture.md)
- [Database](docs/database.md)
- [Integrations](docs/integrations.md)
- [Content strategy](docs/content-strategy.md)
- [Admin guide](docs/admin-guide.md)
- [Production readiness](docs/production-readiness.md)
- [Progress log](docs/progress.md)
- [Environment variables](.env.example)

## Deploying

Any Node 20+ host that runs Next.js works (Vercel, Fly, Render, a container). Set `NEXT_PUBLIC_SITE_URL`. Keep `NEXT_PUBLIC_DEMO_MODE=true` until Supabase Auth and payments are wired; see [production readiness](docs/production-readiness.md) for the launch checklist.

Not affiliated with any athlete shown. Sur Coffee names and products are used for this concept with reference to the public website; replace placeholder logos with official brand files before any public release.
