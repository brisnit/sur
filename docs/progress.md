# Progress log

## Milestones

| Commit | Phase | Delivered |
|---|---|---|
| `8f1fd46` | Init | Next.js 16 scaffold |
| `b3bac40` | 1 | Brand research, design tokens, fonts, app shell (nav, tab bar, search, order strip), home experience with hero film |
| `91cc394` | 2 | Sur TV (films, shorts, series, player with chapters, captions and resume), athletes, journal, sport hubs |
| `bf48846` | 3 | Café ordering (menu, customizer, bag, sandbox checkout, tracker, favorites), SUR SUPPLY shop, coffee finder, cart |
| `5391ed9` | 4 | The Lineup (feed, post detail, STOKED, reports), upload wizard with metadata stripping, challenges, My Sur profile |
| `77409af` | 5 | Events with RSVP, waitlist and .ics; Explore map; café pages; the Ritual Club (points, tiers, passport stamps); About, guidelines, credits, offline |
| `8807378` | 6a | Staff console: signed sessions, proxy + server guard + API permission checks, moderation, reports, events, cafés, rewards, campaigns, roles, audit |
| `0ce18c8` | 6b | PWA (manifest, icons, service worker), design-system reference, Supabase schema, RLS policies, triggers and the SQL test suite |
| *this commit* | 6c | Integration adapters and status, health endpoint, `.env.example`, unit and e2e tests, axe accessibility fixes, responsive screenshots, documentation |

## Test results (2026-12-11)

| Suite | Command | Result |
|---|---|---|
| Typecheck | `npm run typecheck` | Clean |
| Lint | `npm run lint` | 0 problems |
| Unit | `npm test` | 51 / 51 passed (9 files: pricing, visibility, rewards, feeds, finder, session, admin API, seed sync, ics) |
| Build | `npm run build` | Succeeds; static, partially prerendered and dynamic routes plus proxy |
| End to end | `npm run test:e2e` against the production build | **68 / 68 passed**: the 9 required journeys on desktop and mobile, plus axe on 24 pages and admin moderation at both sizes |
| Database | `npm run test:db` | 33 / 33 RLS and trigger checks passed on `supabase/postgres` |
| Screens | `npm run test:screens` | 12 pages × 7 widths → `screenshots/<width>/` |
| Offline | Manual with Playwright | A cached page is served offline; an uncached page shows `/offline` |
| Staff permissions | curl matrix | 401 wrong passcode / forged cookie, 403 wrong role / cross-site / super_admin grant, 422 missing note, 409 duplicate approve |

## The nine required journeys (`tests/e2e/journeys.spec.ts`)

1. Film → athlete → order their featured coffee ✔
2. Customize a drink → pickup order ✔
3. Buy a bag of coffee and an apparel item ✔
4. Upload a clip → approve in admin → appears in The Lineup ✔
5. Register for an event → see it in the profile ✔
6. Coffee finder → add the recommendation to the cart ✔
7. Join a challenge → view the submitted entry ✔
8. Save a film → resume later ✔
9. Private or unapproved content is blocked for others, and the admin is blocked for members ✔

## Next up

See [production-readiness.md](production-readiness.md). Priority order: Supabase switch-over, staff auth, Square sandbox verification, Shopify cart, then content replacement.
