import { coffees, products } from "@/content/products";
import type { Product } from "./types";

export type FinderAnswers = {
  method?: "espresso" | "drip" | "pourover" | "frenchpress" | "coldbrew" | "moka" | "instant";
  flavor?: "chocolate" | "caramel" | "fruity" | "nutty" | "floral";
  roast?: "Light" | "Medium" | "Dark" | "any";
  strength?: 1 | 2 | 3 | 4 | 5;
  milk?: boolean;
  caffeine?: "Full" | "Half" | "Decaf";
};

export type FinderResult = { product: Product; score: number; reasons: string[] };

const roastScale = { Light: 1, Medium: 2, "Medium Dark": 3, Dark: 4 } as const;

/**
 * Transparent product matching. Every point awarded comes with a human-readable reason,
 * which is shown to the customer. Weights:
 *   caffeine match 40 (mismatch is disqualifying for Decaf/Half) · brew method 25 · flavor 20 ·
 *   roast 15 (−6 per step away) · strength 10 (−4 per step away) · milk 5
 */
export function recommend(a: FinderAnswers, limit = 3): FinderResult[] {
  const pool = coffees.filter((p) => p.finder && !p.categories.includes("Subscriptions"));
  const results = pool.map((p) => {
    let score = 0;
    const reasons: string[] = [];
    if (a.caffeine) {
      if (p.caffeine === a.caffeine) {
        score += 40;
        if (a.caffeine !== "Full") reasons.push(a.caffeine === "Decaf" ? "Swiss Water decaf, as requested" : "Half the caffeine, as requested");
      } else if (a.caffeine !== "Full") score -= 100;
    }
    if (a.method && p.finder!.methods.includes(a.method)) {
      score += 25;
      reasons.push(`Roasted to shine as ${methodLabel[a.method]}`);
    }
    if (a.flavor && p.finder!.flavors.some((f) => f === a.flavor || (a.flavor === "caramel" && f === "sweet"))) {
      score += 20;
      reasons.push(`Tasting notes of ${p.notes?.slice(0, 2).join(" & ").toLowerCase()}`);
    }
    if (a.roast && a.roast !== "any" && p.roast) {
      const d = Math.abs(roastScale[p.roast] - roastScale[a.roast]);
      score += 15 - d * 6;
      if (d === 0) reasons.push(`${p.roast} roast, right where you like it`);
    }
    if (a.strength && p.strength) {
      const d = Math.abs(p.strength - a.strength);
      score += 10 - d * 4;
      if (d === 0) reasons.push(a.strength >= 4 ? "Bold and full bodied" : a.strength <= 2 ? "Delicate and bright" : "Balanced strength");
    }
    if (a.milk !== undefined && p.finder!.milk === a.milk) {
      score += 5;
      reasons.push(a.milk ? "Holds up beautifully with milk" : "Best enjoyed black");
    }
    return { product: p, score, reasons };
  });
  return results
    .filter((r) => r.score > 0)
    .sort((x, y) => y.score - x.score || x.product.price - y.product.price)
    .slice(0, limit);
}

export const methodLabel: Record<NonNullable<FinderAnswers["method"]>, string> = {
  espresso: "espresso",
  drip: "drip coffee",
  pourover: "pour over",
  frenchpress: "French press",
  coldbrew: "cold brew",
  moka: "moka pot",
  instant: "instant on the go",
};

export const grindFor = (method?: FinderAnswers["method"]) =>
  ({ espresso: "Espresso", moka: "Espresso", drip: "Drip", pourover: "Pour Over", frenchpress: "French Press", coldbrew: "Cold Brew", instant: "Whole Bean" })[method ?? "drip"] ?? "Whole Bean";

export const finderProductCount = products.length;
