# Production readiness

This build is a **complete, demonstration-mode product**. Every journey works end to end on device. The items below have to be done before real members, real money or real athletes are involved.

## Launch blockers

| # | Item | Owner | Detail |
|---|---|---|---|
| 1 | **Brand approval** | Sur | Logo received; still needed: colors, type, an SVG logo and an approved app icon; sign-off on "The Ritual of Adventure" as a platform line |
| 2 | **Supabase project** | Eng | Create the project, push migrations, seed, Storage bucket and Auth (email OTP); see [database.md](database.md) |
| 3 | **Data layer switch-over** | Eng | Replace demo store actions with Supabase queries and RPCs, following the mapping in [architecture.md](architecture.md). Keep the demo store for `NEXT_PUBLIC_DEMO_MODE=true` previews |
| 4 | **Staff auth** | Eng | Replace the demo passcode with Supabase Auth plus `user_roles`. The demo sign-in already refuses to run outside demo mode |
| 5 | **Square** | Sur + Eng | Credentials, location ids, catalog sync, Web Payments SDK, webhooks; verify in sandbox, then live. See [integrations.md](integrations.md) |
| 6 | **Shopify** | Sur + Eng | Storefront token, product handle mapping, cart → `checkoutUrl`, subscriptions app, `orders/paid` webhook |
| 7 | **Remove demo content** | Content | Fictional athletes, community, events and concept products. Replace demo prices and hours with synced data |
| 8 | **Rewards approval** | Sur + Legal | Approve or edit every proposed value, the terms, the expiry policy and the under-18 rules; then set `reward_rules.status = 'approved'` |
| 9 | **Legal** | Legal | Privacy policy, terms, community guidelines review, COPPA/CCPA review for 16–17 members, athlete and filmer release forms, music licensing for films |
| 10 | **Video** | Eng + Content | Mux or Cloudflare Stream account, uploads of owned films, captions for every film, `hls.js` for non-Safari |
| 11 | **Upload pipeline** | Eng | Server-side EXIF/GPS strip and resize (Edge Function or image service) before moderators see media. Add automated nudity and violence screening before the human queue |
| 12 | **Rate limiting and abuse** | Eng | Rate limits on posts, reports, comments and RSVPs (Upstash/Redis or Supabase), plus CAPTCHA on sign-up |

## Should-do before launch

- Error monitoring (Sentry) and uptime checks on `/api/health`.
- Product analytics with consent (PostHog or Vercel Analytics). There are no third-party trackers today.
- A security header pass: CSP (including the video and Mapbox hosts), HSTS and Permissions-Policy.
- Transactional email for receipts and RSVP confirmations (Resend), and web push for order-ready.
- A tide provider (NOAA CO-OPS) and a decision on whether conditions are live by default.
- Mapbox basemap with region-level pins only.
- A CMS decision: Supabase tables with the console Content section, or a headless CMS such as Sanity.
- Load testing for drop days, and Lighthouse budgets in CI.
- A backup and restore drill for Postgres.

## Deployment

1. Vercel project, linked to `main`. Node 20+.
2. Set the environment variables from `.env.example`. Production needs `NEXT_PUBLIC_DEMO_MODE=false`, a strong `ADMIN_SESSION_SECRET` (32+ random bytes) and **no** `DEMO_ADMIN_PASSCODE`.
3. `npm run check` (typecheck, lint, unit tests) and `npm run build` in CI. Run Playwright against the preview URL with `PLAYWRIGHT_BASE_URL`.
4. Run `supabase db push` from CI on merge, then `npm run test:db` against a branch database.
5. Point the domain, then confirm `/manifest.webmanifest`, `/sw.js` and `/api/health`.

## Known limitations of this build

- All member data lives in one browser's localStorage. There's no cross-device sync, and clearing site data resets it (there's also a "Reset demo data" control in settings and the demo menu).
- Order tracking timing is simulated and labeled as such.
- Shopify and Square adapters are written but haven't been run against real accounts.
- Conditions are sample data unless `CONDITIONS_PROVIDER=open-meteo` is set. Tides are always sample data.
- The demo staff console applies changes to the demo store after the server authorizes them. In production the server writes to Postgres.
- Push and email notifications aren't sent; notifications are in-app only.
- Explore uses a stylized coastline, not a real basemap.
- Some films are photo sequences ("Photo film") where no licensed footage existed.
