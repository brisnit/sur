import { describe, expect, it } from "vitest";
import { recommend } from "@/lib/finder";

describe("coffee finder", () => {
  it("explains every recommendation", () => {
    const r = recommend({ method: "pourover", flavor: "fruity", roast: "Light", strength: 2, caffeine: "Full" });
    expect(r.length).toBeGreaterThan(0);
    for (const x of r) expect(x.reasons.length).toBeGreaterThan(0);
    expect(r[0].score).toBeGreaterThanOrEqual(r[r.length - 1].score);
  });

  it("only recommends decaf to people who asked for decaf", () => {
    const r = recommend({ caffeine: "Decaf", method: "drip" });
    expect(r.every((x) => x.product.caffeine === "Decaf")).toBe(true);
  });
});
