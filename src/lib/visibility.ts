import type { CommunityPost, Role } from "./types";

export type Viewer = { handle?: string; role: Role | "guest"; following?: string[] };

const STAFF_ROLES: Role[] = ["super_admin", "administrator", "editor", "community_moderator"];

export const isStaff = (v: Viewer) => v.role !== "guest" && STAFF_ROLES.includes(v.role);

/**
 * Single source of truth for whether a viewer may see a community post.
 * Mirrors the `community_posts_select` RLS policy in supabase/migrations.
 */
export function canViewPost(post: Pick<CommunityPost, "author" | "status" | "visibility">, viewer: Viewer): boolean {
  if (post.author === viewer.handle && viewer.handle) return post.status !== "removed" || isStaff(viewer);
  if (isStaff(viewer)) return true;
  if (post.status !== "approved") return false;
  if (post.visibility === "public") return true;
  if (post.visibility === "followers") return Boolean(viewer.following?.includes(post.author));
  return false;
}

/** Posts eligible for public feeds, recognitions and cross-surface placements. */
export const isPubliclyListed = (post: Pick<CommunityPost, "status" | "visibility">) => post.status === "approved" && post.visibility === "public";

/** Strip anything that could reveal a precise location. We only keep a general region string. */
export function sanitizeRegion(input: string): string {
  const cleaned = input
    .replace(/-?\d{1,3}\.\d{2,}\s*,\s*-?\d{1,3}\.\d{2,}/g, "") // lat,lng pairs
    .replace(/\b\d{1,3}°\s*\d{1,2}['′]?\s*\d{0,2}(\.\d+)?["″]?\s*[NSEW]?/gi, "") // DMS coordinates
    .replace(/https?:\/\/\S+/g, "") // map links
    .replace(/\s{2,}/g, " ")
    .trim();
  return cleaned.slice(0, 48);
}
