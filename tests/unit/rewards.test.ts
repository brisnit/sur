import { describe, expect, it } from "vitest";
import { clubConfig } from "@/content/club";
import { award, balanceOf, lifetimeOf, redeem, tierFor, type LedgerEntry } from "@/lib/rewards";

const now = new Date("2026-12-11T16:00:00Z");

describe("points ledger", () => {
  it("never awards the same source twice", () => {
    const a = award([], { key: "order:SUR-1", points: 100, reason: "x" }, now);
    const b = award(a.ledger, { key: "order:SUR-1", points: 100, reason: "x" }, now);
    expect(b.awarded).toBe(false);
    expect(b.reason).toBe("duplicate");
    expect(balanceOf(b.ledger)).toBe(100);
  });

  it("caps approved-post rewards per week to stop farming", () => {
    let ledger: LedgerEntry[] = [];
    for (let i = 0; i < clubConfig.maxApprovedPostRewardsPerWeek + 2; i++) ledger = award(ledger, { key: `post:p${i}`, points: 50, reason: "post" }, now).ledger;
    expect(ledger.length).toBe(clubConfig.maxApprovedPostRewardsPerWeek);
    const nextWeek = new Date(now.getTime() + 8 * 86400_000);
    expect(award(ledger, { key: "post:later", points: 50, reason: "post" }, nextWeek).awarded).toBe(true);
  });

  it("refuses redemptions beyond the balance and debits exactly once", () => {
    const { ledger } = award([], { key: "x", points: 1000, reason: "x" }, now);
    expect(redeem(ledger, "r-drink", 1200, now).awarded).toBe(false);
    const r = redeem(ledger, "r-pastry", 600, now);
    expect(r.awarded).toBe(true);
    expect(balanceOf(r.ledger)).toBe(400);
    expect(lifetimeOf(r.ledger)).toBe(1000);
  });

  it("maps lifetime points to tiers", () => {
    expect(tierFor(0).current.name).toBe("Grom");
    expect(tierFor(1500).current.name).toBe("Local");
    expect(tierFor(9999).next).toBeUndefined();
    expect(tierFor(750).progress).toBeCloseTo(0.5);
  });

  it("is labelled as a proposal until approved", () => {
    expect(clubConfig.status).toBe("proposed");
  });
});
