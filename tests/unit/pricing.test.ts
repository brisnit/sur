import { describe, expect, it } from "vitest";
import { cafeTotals, normalizeSelection, shopTotals, toCartLine, unitPrice } from "@/lib/pricing";
import type { ShopCartLine } from "@/lib/types";

const latte = { menuItemId: "iced-latte", size: "12oz", temperature: "iced" as const, milk: "oat", shots: 2, sweetness: "regular", quantity: 1 };

describe("café pricing", () => {
  it("adds modifier upcharges to the base price", () => {
    const base = unitPrice({ menuItemId: "iced-latte", quantity: 1 });
    expect(unitPrice(latte)).toBeGreaterThan(base);
  });

  it("clamps quantity and shots into allowed ranges", () => {
    const n = normalizeSelection({ ...latte, quantity: 99, shots: 40 });
    expect(n.quantity).toBe(20);
    expect(n.shots).toBeLessThanOrEqual(5);
    expect(normalizeSelection({ ...latte, quantity: 0 }).quantity).toBe(1);
  });

  it("drops modifiers that don't exist on the menu", () => {
    const n = normalizeSelection({ ...latte, milk: "unicorn", syrups: ["vanilla", "not-a-syrup"] });
    expect(n.milk).not.toBe("unicorn");
    expect(n.syrups).not.toContain("not-a-syrup");
  });

  it("rejects unknown menu items", () => {
    expect(() => normalizeSelection({ menuItemId: "nope", quantity: 1 })).toThrow();
  });

  it("computes totals with promo, tax and tip, never discounting below zero", () => {
    const lines = [toCartLine(latte, "a"), toCartLine({ ...latte, quantity: 2 }, "b")];
    const t = cafeTotals(lines, { tipRate: 0.15, promo: "dawn10" });
    expect(t.promoValid).toBe(true);
    expect(t.discount).toBeCloseTo(t.subtotal * 0.1, 2);
    expect(t.total).toBeCloseTo(t.subtotal - t.discount + t.tax + t.tip, 2);
    const free = cafeTotals(lines, { rewardCredit: 999 });
    expect(free.discount).toBe(free.subtotal);
    expect(free.tax).toBe(0);
  });

  it("ignores shop-only or unknown promo codes at the café", () => {
    const lines = [toCartLine(latte, "a")];
    expect(cafeTotals(lines, { promo: "BOGUS" }).discount).toBe(0);
  });

  it("adds the delivery fee only for delivery", () => {
    const lines = [toCartLine(latte, "a")];
    expect(cafeTotals(lines, { delivery: true }).deliveryFee).toBe(3.99);
    expect(cafeTotals(lines).deliveryFee).toBe(0);
  });
});

describe("shop pricing", () => {
  const line = (unitPrice: number, quantity = 1, sub?: number): ShopCartLine => ({ lineId: "x", productSlug: "p", variant: "v", quantity, unitPrice, subscription: sub ? { frequencyWeeks: 2, discount: sub } : undefined });

  it("charges shipping under the free-shipping threshold", () => {
    expect(shopTotals([line(20)]).shipping).toBeGreaterThan(0);
    expect(shopTotals([line(30, 2)]).shipping).toBe(0);
  });

  it("applies subscription discounts per line", () => {
    expect(shopTotals([line(20, 1, 0.1)]).subtotal).toBe(18);
  });

  it("rejects café-only promo codes", () => {
    expect(shopTotals([line(20)], "FIRSTWAVE").promoValid).toBe(false);
  });
});
