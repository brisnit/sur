import { menuItemById, modifierGroups } from "@/content/menu";
import type { CafeCartLine, DrinkSelection, ShopCartLine } from "./types";

/** Demonstration tax rate (Orange County / San Diego ≈ 7.75%). Production uses Square's tax calculation. */
export const CAFE_TAX_RATE = 0.0775;
export const SHOP_FREE_SHIPPING = 60;
export const SHOP_SHIPPING = 7.95;

const option = (groupId: string, optionId?: string) => modifierGroups[groupId]?.options.find((o) => o.id === optionId);

/** Fill in defaults so a partial selection (e.g. an athlete's ritual) is always complete. */
export function normalizeSelection(sel: DrinkSelection): DrinkSelection {
  const item = menuItemById(sel.menuItemId);
  if (!item) throw new Error(`Unknown menu item ${sel.menuItemId}`);
  const has = (g: string) => item.modifiers.includes(g);
  const def = <T,>(g: string) => modifierGroups[g]?.default as T;
  return {
    menuItemId: item.id,
    quantity: Math.max(1, Math.min(20, sel.quantity || 1)),
    temperature: item.temps.length ? (sel.temperature && item.temps.includes(sel.temperature) ? sel.temperature : item.temps[0]) : undefined,
    size: has("size") ? sel.size && option("size", sel.size) ? sel.size : def<string>("size") : undefined,
    milk: has("milk") ? sel.milk && option("milk", sel.milk) ? sel.milk : def<string>("milk") : undefined,
    shots: has("shots") ? clamp(sel.shots ?? def<number>("shots"), modifierGroups.shots.min ?? 1, modifierGroups.shots.max ?? 5) : undefined,
    sweetness: has("sweetness") ? sel.sweetness ?? def<string>("sweetness") : undefined,
    syrups: has("syrups") ? (sel.syrups ?? []).filter((s) => option("syrups", s)) : undefined,
    ice: has("ice") && (sel.temperature ?? item.temps[0]) === "iced" ? sel.ice ?? def<string>("ice") : undefined,
    notes: sel.notes?.slice(0, 140),
  };
}

const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));

/** Unit price for one drink, including modifier upcharges. */
export function unitPrice(selection: DrinkSelection): number {
  const sel = normalizeSelection(selection);
  const item = menuItemById(sel.menuItemId)!;
  let price = item.price;
  if (sel.size) price += option("size", sel.size)?.price ?? 0;
  if (sel.milk) price += option("milk", sel.milk)?.price ?? 0;
  if (sel.shots !== undefined) {
    const baseShots = modifierGroups.shots.default as number;
    price += Math.max(0, sel.shots - baseShots) * modifierGroups.shots.options[0].price;
  }
  for (const s of sel.syrups ?? []) price += option("syrups", s)?.price ?? 0;
  return round(price);
}

export function describeSelection(selection: DrinkSelection): { label: string; detail: string } {
  const sel = normalizeSelection(selection);
  const item = menuItemById(sel.menuItemId)!;
  const bits: string[] = [];
  if (sel.size) bits.push(option("size", sel.size)!.label);
  if (sel.temperature && item.temps.length > 1) bits.push(sel.temperature === "iced" ? "Iced" : "Hot");
  if (sel.milk && sel.milk !== "whole") bits.push(option("milk", sel.milk)!.label + (sel.milk === "none" ? "" : " milk"));
  if (sel.shots !== undefined && sel.shots !== modifierGroups.shots.default) bits.push(`${sel.shots} shots`);
  if (sel.sweetness && sel.sweetness !== "regular") bits.push(option("sweetness", sel.sweetness)!.label);
  for (const s of sel.syrups ?? []) bits.push(option("syrups", s)!.label);
  if (sel.ice && sel.ice !== "regular") bits.push(option("ice", sel.ice)!.label);
  if (sel.notes) bits.push(`“${sel.notes}”`);
  return { label: item.name, detail: bits.join(" · ") || "As it comes" };
}

export function toCartLine(selection: DrinkSelection, lineId: string): CafeCartLine {
  const sel = normalizeSelection(selection);
  const { label, detail } = describeSelection(sel);
  return { lineId, selection: sel, unitPrice: unitPrice(sel), label, detail };
}

export const PROMO_CODES: Record<string, { label: string; kind: "percent" | "amount"; value: number; scope: "cafe" | "shop" | "both" }> = {
  DAWN10: { label: "10% off — demo code", kind: "percent", value: 0.1, scope: "both" },
  FIRSTWAVE: { label: "$3 off your first order — demo code", kind: "amount", value: 3, scope: "cafe" },
};

export function cafeTotals(lines: CafeCartLine[], opts: { tipRate?: number; tipAmount?: number; promo?: string; rewardCredit?: number; delivery?: boolean } = {}) {
  const subtotal = round(lines.reduce((s, l) => s + l.unitPrice * l.selection.quantity, 0));
  const promo = opts.promo ? PROMO_CODES[opts.promo.toUpperCase()] : undefined;
  const promoValid = promo && promo.scope !== "shop";
  let discount = 0;
  if (promoValid) discount += promo.kind === "percent" ? subtotal * promo.value : promo.value;
  discount += opts.rewardCredit ?? 0;
  discount = round(Math.min(discount, subtotal));
  const deliveryFee = opts.delivery ? 3.99 : 0;
  const taxable = Math.max(0, subtotal - discount);
  const tax = round(taxable * CAFE_TAX_RATE);
  const tip = round(opts.tipAmount ?? subtotal * (opts.tipRate ?? 0));
  const total = round(taxable + tax + tip + deliveryFee);
  return { subtotal, discount, tax, tip, deliveryFee, total, promoValid: Boolean(promoValid), promoLabel: promoValid ? promo!.label : undefined };
}

export function shopTotals(lines: ShopCartLine[], promoCode?: string) {
  const subtotal = round(lines.reduce((s, l) => s + l.unitPrice * l.quantity * (1 - (l.subscription?.discount ?? 0)), 0));
  const promo = promoCode ? PROMO_CODES[promoCode.toUpperCase()] : undefined;
  const promoValid = promo && promo.scope !== "cafe";
  const discount = promoValid ? round(promo.kind === "percent" ? subtotal * promo.value : promo.value) : 0;
  const shipping = subtotal - discount >= SHOP_FREE_SHIPPING || subtotal === 0 ? 0 : SHOP_SHIPPING;
  const tax = round((subtotal - discount) * CAFE_TAX_RATE);
  return { subtotal, discount, shipping, tax, total: round(subtotal - discount + shipping + tax), promoValid: Boolean(promoValid), toFreeShipping: Math.max(0, round(SHOP_FREE_SHIPPING - subtotal)) };
}

export const round = (n: number) => Math.round(n * 100) / 100;
export const money = (n: number) => `$${n.toFixed(2)}`;
