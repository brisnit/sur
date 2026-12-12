import { clubConfig } from "@/content/club";

export type LedgerEntry = {
  id: string;
  /** Idempotency key — one award per source. e.g. "order:SUR-1042", "event:cupping-101", "post:p01". */
  key: string;
  points: number;
  reason: string;
  at: string;
};

export type AwardResult = { ledger: LedgerEntry[]; awarded: boolean; reason?: "duplicate" | "weekly_cap" };

/**
 * Append-only points ledger with duplicate protection and anti-farming caps.
 * Mirrors the unique (member_id, source_key) constraint on rewards_ledger.
 */
export function award(ledger: LedgerEntry[], entry: Omit<LedgerEntry, "id" | "at">, now = new Date()): AwardResult {
  if (ledger.some((e) => e.key === entry.key)) return { ledger, awarded: false, reason: "duplicate" };
  if (entry.key.startsWith("post:")) {
    const weekAgo = now.getTime() - 7 * 86400_000;
    const recent = ledger.filter((e) => e.key.startsWith("post:") && new Date(e.at).getTime() > weekAgo).length;
    if (recent >= clubConfig.maxApprovedPostRewardsPerWeek) return { ledger, awarded: false, reason: "weekly_cap" };
  }
  const next: LedgerEntry = { ...entry, id: `l_${entry.key}`, at: now.toISOString() };
  return { ledger: [...ledger, next], awarded: true };
}

export function redeem(ledger: LedgerEntry[], rewardId: string, cost: number, now = new Date()): AwardResult {
  const balance = balanceOf(ledger);
  if (balance < cost) return { ledger, awarded: false };
  const key = `redeem:${rewardId}:${now.getTime()}`;
  return { ledger: [...ledger, { id: `l_${key}`, key, points: -cost, reason: `Redeemed: ${rewardId}`, at: now.toISOString() }], awarded: true };
}

export const balanceOf = (ledger: LedgerEntry[]) => ledger.reduce((s, e) => s + e.points, 0);
export const lifetimeOf = (ledger: LedgerEntry[]) => ledger.reduce((s, e) => s + Math.max(0, e.points), 0);

export function tierFor(lifetime: number) {
  const tiers = clubConfig.tiers;
  let current = tiers[0];
  for (const t of tiers) if (lifetime >= t.min) current = t;
  const next = tiers.find((t) => t.min > lifetime);
  return { current, next, progress: next ? (lifetime - current.min) / (next.min - current.min) : 1 };
}
