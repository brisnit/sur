# Integrations

Status as of 2026-12-11. "Verified" means we called the real service from this codebase and checked the result. `GET /api/health` and the About page ("What's connected in this build") report the live state from environment variables, without exposing any values.

| Integration | Purpose | State in this build | Credentials needed |
|---|---|---|---|
| **Open-Meteo** | Marine and weather conditions | **Verified**: live call returned real swell, wind and water data with `CONDITIONS_PROVIDER=open-meteo`. The default is labeled sample data. | None (CC BY 4.0 attribution shown) |
| **Supabase** | Auth, Postgres, Storage | **Schema and RLS verified** on the official `supabase/postgres` image (33/33). The app still runs on the demo store; clients are ready in `src/lib/supabase/`. | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` |
| **Square** | Café catalog, orders, payments, gift cards | **Demo**: the adapter (`square.ts`) is written but NOT verified. Checkout is a labeled sandbox; no order reaches a café and no card is charged. | `SQUARE_ENVIRONMENT`, `SQUARE_ACCESS_TOKEN`, `SQUARE_LOCATION_ID`, `NEXT_PUBLIC_SQUARE_APPLICATION_ID`, `SQUARE_WEBHOOK_SIGNATURE_KEY` |
| **Shopify Storefront** | Coffee, gear, apparel, Roaster's Club | **Demo**: the adapter (`shopify.ts`) is written but NOT verified. Product data is local; confirmations are sandbox. | `SHOPIFY_STORE_DOMAIN`, `SHOPIFY_STOREFRONT_TOKEN`, `SHOPIFY_WEBHOOK_SECRET` |
| **Mux** (or Cloudflare Stream) | Adaptive video | **Demo**: films play openly licensed local clips and photo sequences | `NEXT_PUBLIC_MUX_ENV_KEY` or `NEXT_PUBLIC_CLOUDFLARE_STREAM_SUBDOMAIN` |
| **Mapbox** | Explore basemap | **Demo**: a stylized coast map with an accessible list | `NEXT_PUBLIC_MAPBOX_TOKEN` |
| Tides (NOAA CO-OPS or a commercial API) | Tide times | Not connected; tide is sample data, labeled | Depends on provider |
| Push / email | Notifications | Not connected; in-app notifications only | e.g. Resend, OneSignal |

## Commerce requirements

**Café (Square)**

1. Sur's Square account, with a production application and a sandbox application.
2. Map each café to a Square `location_id` (`locations.square_location_id`).
3. Sync Catalog into `menu_items` and `menu_availability` (menu, modifiers, 86'd items) with a webhook on `catalog.version.updated`.
4. Checkout creates an Order through the server, then takes payment with the Web Payments SDK (card, Apple Pay, Google Pay) or a Square-hosted checkout link.
5. Order status comes from `order.updated` webhooks (verified with the signature key) and is written to `cafe_orders`, which drives the tracker. Today's tracker animation is simulated and labeled "Demo timing".
6. Points are awarded only on a **paid** webhook, through `award_order_points()`, keyed by order id.

**Retail (Shopify)**

1. A Storefront API access token with product, collection and cart scopes.
2. Map products by handle. Our 15 verified products use Sur's real names and handles; 8 apparel and gear items are demo concepts and must be removed or replaced.
3. Cart: `cartCreate` and `cartLinesAdd`, then redirect to Shopify `checkoutUrl`. We never take retail payment ourselves.
4. Roaster's Club: a Shopify subscriptions app (selling plans). The 10% figure shown is a demo placeholder.
5. An `orders/paid` webhook mirrors orders into `shop_orders` and awards points.

## Video infrastructure

- `VideoSource.provider` (`src/lib/types.ts`) is `local`, `stills`, `mux` or `cloudflare`. `src/lib/video.ts` already resolves Mux and Cloudflare Stream playback ids to HLS manifests. Safari plays HLS natively; add `hls.js` for Chromium and Firefox before switching on.
- Captions are WebVTT tracks per film. The demo films ship captions where we wrote the narration.
- Resume uses `watch_progress`, saved every 3 seconds of playback and on pause or end.
- Rights: only use films Sur owns or has licensed for in-app streaming. Every clip in the demo is listed in `ATTRIBUTION.md`.

## Not done, on purpose

- No live payments, and no live orders sent to cafés.
- No real athlete data. Demo athletes are fictional and labeled.
- No exact surf-spot coordinates. Explore uses region-level pins, and community uploads are stripped of GPS.
