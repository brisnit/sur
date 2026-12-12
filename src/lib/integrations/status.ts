/**
 * What is actually connected. "verified" means we exercised it end-to-end during development
 * (see docs/integrations.md for the date and what was tested). Nothing here exposes secret values.
 */
export type IntegrationState = "demo" | "configured" | "verified";
export type Integration = { id: string; name: string; purpose: string; state: IntegrationState; note: string };

const has = (...keys: string[]) => keys.every((k) => Boolean(process.env[k]));

export function integrationStatus(): Integration[] {
  const conditionsLive = process.env.CONDITIONS_PROVIDER === "open-meteo";
  return [
    {
      id: "supabase",
      name: "Supabase",
      purpose: "Auth, Postgres with RLS, storage for uploads",
      state: has("NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_ANON_KEY") ? "configured" : "demo",
      note: "Schema and RLS are verified against Supabase Postgres (scripts/test-db.sh). The app still runs on the on-device demo store until the data layer is switched over.",
    },
    {
      id: "square",
      name: "Square",
      purpose: "Café menu, orders and payments",
      state: has("SQUARE_ACCESS_TOKEN", "SQUARE_LOCATION_ID") ? "configured" : "demo",
      note: "Checkout runs as a clearly labelled sandbox. No order is sent to a café and no card is charged.",
    },
    {
      id: "shopify",
      name: "Shopify Storefront",
      purpose: "Sur Supply products, cart, subscriptions",
      state: has("SHOPIFY_STORE_DOMAIN", "SHOPIFY_STOREFRONT_TOKEN") ? "configured" : "demo",
      note: "Catalog is local demo content; shipped orders are sandbox confirmations.",
    },
    {
      id: "conditions",
      name: "Open-Meteo",
      purpose: "Surf and weather conditions",
      state: conditionsLive ? "verified" : "demo",
      note: conditionsLive ? "Live marine + forecast data, CC BY 4.0. Tide needs a separate provider." : "Showing labelled sample conditions. Set CONDITIONS_PROVIDER=open-meteo for live data (tested working).",
    },
    {
      id: "mux",
      name: "Mux video",
      purpose: "Adaptive streaming for Sur TV",
      state: has("NEXT_PUBLIC_MUX_ENV_KEY") ? "configured" : "demo",
      note: "Films play licensed local files and photo sequences. Mux playback ids slot into VideoSource.",
    },
    {
      id: "mapbox",
      name: "Mapbox",
      purpose: "Basemap for Explore",
      state: has("NEXT_PUBLIC_MAPBOX_TOKEN") ? "configured" : "demo",
      note: "Without a token Explore uses the stylized coast map with a full list fallback.",
    },
  ];
}
