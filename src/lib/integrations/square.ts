import type { CafeOrder } from "@/lib/types";

/**
 * Square Orders adapter — INTEGRATION POINT, NOT YET VERIFIED.
 * Shape follows Square's Orders API (POST /v2/orders). It is only called when SQUARE_ACCESS_TOKEN and
 * SQUARE_LOCATION_ID are set; until then checkout stays in sandbox mode and says so.
 */
const BASE = process.env.SQUARE_ENVIRONMENT === "production" ? "https://connect.squareup.com" : "https://connect.squareupsandbox.com";

export const squareConfigured = () => Boolean(process.env.SQUARE_ACCESS_TOKEN && process.env.SQUARE_LOCATION_ID);

export async function createSquareOrder(order: Pick<CafeOrder, "id" | "lines" | "number">, idempotencyKey: string) {
  if (!squareConfigured()) throw new Error("Square is not configured");
  const res = await fetch(`${BASE}/v2/orders`, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.SQUARE_ACCESS_TOKEN}`, "Content-Type": "application/json", "Square-Version": "2025-01-23" },
    body: JSON.stringify({
      idempotency_key: idempotencyKey,
      order: {
        location_id: process.env.SQUARE_LOCATION_ID,
        reference_id: order.number,
        line_items: order.lines.map((l) => ({
          name: l.label,
          quantity: String(l.selection.quantity),
          note: l.detail,
          base_price_money: { amount: Math.round(l.unitPrice * 100), currency: "USD" },
        })),
      },
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`Square ${res.status}`);
  return (await res.json()) as { order: { id: string; state: string } };
}
