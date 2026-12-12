import { describe, expect, it } from "vitest";
import { communityPosts, seededPendingPosts } from "@/content/community";
import { FEEDS, feedPosts, type FeedContext } from "@/lib/feeds";

const ctx: FeedContext = { now: new Date("2026-12-11T16:00:00Z").getTime(), interests: ["surf"], follows: [], blocked: [], cafe: "san-clemente" };
const all = [...communityPosts, ...seededPendingPosts];

describe("Lineup feeds", () => {
  it("never include unapproved or non-public posts in any feed", () => {
    for (const f of FEEDS) {
      for (const p of feedPosts(all, f, { ...ctx, follows: all.map((x) => `member:${x.author}`) })) {
        expect(p.status).toBe("approved");
        expect(p.visibility).toBe("public");
      }
    }
  });

  it("never surface younger members by location or in trending", () => {
    expect(feedPosts(all, "local", ctx).some((p) => p.minorAccount)).toBe(false);
    expect(feedPosts(all, "trending", ctx).some((p) => p.minorAccount)).toBe(false);
  });

  it("hide blocked authors everywhere", () => {
    const blocked = communityPosts[0].author;
    for (const f of FEEDS) expect(feedPosts(all, f, { ...ctx, blocked: [blocked] }).some((p) => p.author === blocked)).toBe(false);
  });

  it("filters by sport", () => {
    const list = feedPosts(all, "latest", { ...ctx, sport: "skate" });
    expect(list.length).toBeGreaterThan(0);
    expect(list.every((p) => p.sport === "skate")).toBe(true);
  });

  it("staff picks and featured only contain recognized posts", () => {
    expect(feedPosts(all, "staff-picks", ctx).every((p) => p.staffPick)).toBe(true);
    expect(feedPosts(all, "featured", ctx).every((p) => p.recognition)).toBe(true);
  });
});
