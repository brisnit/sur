import { describe, expect, it } from "vitest";
import { canViewPost, isPubliclyListed, sanitizeRegion } from "@/lib/visibility";
import type { CommunityPost } from "@/lib/types";

const post = (o: Partial<CommunityPost>) => ({ author: "ana", status: "approved", visibility: "public", ...o }) as CommunityPost;

describe("post visibility (mirrors community_posts_select RLS)", () => {
  it("hides anything not approved from other members and guests", () => {
    for (const status of ["pending", "changes_requested", "rejected", "removed", "draft"] as const) {
      expect(canViewPost(post({ status }), { role: "guest" })).toBe(false);
      expect(canViewPost(post({ status }), { role: "member", handle: "ben" })).toBe(false);
    }
  });

  it("lets authors see their own pending posts but not removed ones", () => {
    expect(canViewPost(post({ status: "pending" }), { role: "member", handle: "ana" })).toBe(true);
    expect(canViewPost(post({ status: "removed" }), { role: "member", handle: "ana" })).toBe(false);
  });

  it("lets moderators see everything", () => {
    expect(canViewPost(post({ status: "removed" }), { role: "community_moderator", handle: "mod" })).toBe(true);
  });

  it("respects follower-only and private audiences", () => {
    expect(canViewPost(post({ visibility: "followers" }), { role: "member", handle: "ben" })).toBe(false);
    expect(canViewPost(post({ visibility: "followers" }), { role: "member", handle: "ben", following: ["ana"] })).toBe(true);
    expect(canViewPost(post({ visibility: "private" }), { role: "member", handle: "ben", following: ["ana"] })).toBe(false);
  });

  it("only lists approved public posts", () => {
    expect(isPubliclyListed(post({}))).toBe(true);
    expect(isPubliclyListed(post({ visibility: "followers" }))).toBe(false);
    expect(isPubliclyListed(post({ status: "pending" }))).toBe(false);
  });
});

describe("sanitizeRegion", () => {
  it("strips decimal coordinates, DMS and map links", () => {
    expect(sanitizeRegion("Trestles 33.3826, -117.5889")).toBe("Trestles");
    expect(sanitizeRegion(`Secret reef 33°22'57"N`)).not.toMatch(/\d/);
    expect(sanitizeRegion("Here https://maps.google.com/?q=33.1,-117.2")).toBe("Here");
  });

  it("keeps plain region names and caps length", () => {
    expect(sanitizeRegion("North County San Diego")).toBe("North County San Diego");
    expect(sanitizeRegion("x".repeat(100)).length).toBe(48);
  });
});
