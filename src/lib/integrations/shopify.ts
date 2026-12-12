/**
 * Shopify Storefront adapter — INTEGRATION POINT, NOT YET VERIFIED.
 * Uses the Storefront GraphQL API cartCreate mutation and returns Shopify's hosted checkout URL.
 * Only called when SHOPIFY_STORE_DOMAIN and SHOPIFY_STOREFRONT_TOKEN are set.
 */
export const shopifyConfigured = () => Boolean(process.env.SHOPIFY_STORE_DOMAIN && process.env.SHOPIFY_STOREFRONT_TOKEN);

const CART_CREATE = /* GraphQL */ `
  mutation CartCreate($lines: [CartLineInput!]!) {
    cartCreate(input: { lines: $lines }) {
      cart { id checkoutUrl }
      userErrors { field message }
    }
  }
`;

export async function createShopifyCart(lines: { merchandiseId: string; quantity: number; sellingPlanId?: string }[]) {
  if (!shopifyConfigured()) throw new Error("Shopify is not configured");
  const res = await fetch(`https://${process.env.SHOPIFY_STORE_DOMAIN}/api/2025-01/graphql.json`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Shopify-Storefront-Access-Token": process.env.SHOPIFY_STOREFRONT_TOKEN! },
    body: JSON.stringify({ query: CART_CREATE, variables: { lines } }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`Shopify ${res.status}`);
  const json = (await res.json()) as { data?: { cartCreate: { cart: { id: string; checkoutUrl: string } | null; userErrors: { message: string }[] } } };
  const err = json.data?.cartCreate.userErrors[0];
  if (err || !json.data?.cartCreate.cart) throw new Error(err?.message ?? "Shopify cart failed");
  return json.data.cartCreate.cart;
}
