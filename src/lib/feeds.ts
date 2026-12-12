import type { CommunityPost, SportSlug } from "./types";
import { isPubliclyListed } from "./visibility";

export const FEEDS = ["for-you", "following", "local", "trending", "latest", "staff-picks", "featured"] as const;
export type Feed = (typeof FEEDS)[number];
export const feedLabels: Record<Feed, string> = {
  "for-you": "For You",
  following: "Following",
  local: "Local",
  trending: "Trending",
  latest: "Latest",
  "staff-picks": "Staff Picks",
  featured: "Featured",
};

/** General regions considered "local" to each café. Regions only — never spots or coordinates. */
export const localRegions: Record<string, string[]> = {
  "san-clemente": ["San Clemente", "Dana Point", "San Onofre", "Capistrano", "Orange County"],
  bashams: ["San Clemente", "Dana Point", "San Onofre", "Capistrano", "Orange County"],
  "laguna-beach": ["Laguna", "Dana Point", "Aliso", "Orange County"],
  "huntington-beach": ["Huntington", "Newport", "Seal Beach", "Orange County"],
  "ob-beans": ["Ocean Beach", "Point Loma", "Pacific Beach", "La Jolla", "San Diego"],
};

export type FeedContext = {
  now: number;
  interests: SportSlug[];
  follows: string[]; // "member:<handle>" and "athlete:<slug>"
  blocked: string[];
  cafe: string;
  sport?: SportSlug | null;
};

const ageHours = (p: CommunityPost, now: number) => Math.max(1, (now - new Date(p.createdAt).getTime()) / 3600_000);
const followsAuthor = (p: CommunityPost, follows: string[]) => follows.includes(`member:${p.author}`) || p.tagged.some((t) => follows.includes(`athlete:${t}`));

/** Hacker-News style decay so fresh posts with momentum rise. */
export const trendingScore = (p: CommunityPost, now: number) => (p.stoked + 2 * p.comments.length) / Math.pow(ageHours(p, now) + 2, 0.8);

/**
 * For You is deliberately simple and explainable: interest match, follow graph, momentum,
 * recognitions and freshness. Each component is visible in this function.
 */
export function forYouScore(p: CommunityPost, ctx: FeedContext) {
  let score = trendingScore(p, ctx.now) * 10;
  if (ctx.interests.includes(p.sport)) score += 6;
  if (followsAuthor(p, ctx.follows)) score += 8;
  if (p.recognition) score += 4;
  if (p.staffPick) score += 3;
  return score;
}

/** Only approved, public posts from people the viewer hasn't blocked ever enter a feed. */
export function feedPosts(all: CommunityPost[], feed: Feed, ctx: FeedContext): CommunityPost[] {
  let list = all.filter((p) => isPubliclyListed(p) && !ctx.blocked.includes(p.author));
  if (ctx.sport) list = list.filter((p) => p.sport === ctx.sport);
  const latest = (a: CommunityPost, b: CommunityPost) => b.createdAt.localeCompare(a.createdAt);
  switch (feed) {
    case "following":
      return list.filter((p) => followsAuthor(p, ctx.follows)).sort(latest);
    case "local": {
      const regions = localRegions[ctx.cafe] ?? [];
      // Younger members are never surfaced by location.
      return list.filter((p) => !p.minorAccount && regions.some((r) => p.region.toLowerCase().includes(r.toLowerCase()))).sort(latest);
    }
    case "trending":
      return list.filter((p) => !p.minorAccount).sort((a, b) => trendingScore(b, ctx.now) - trendingScore(a, ctx.now));
    case "latest":
      return list.sort(latest);
    case "staff-picks":
      return list.filter((p) => p.staffPick).sort(latest);
    case "featured":
      return list.filter((p) => p.recognition).sort(latest);
    default:
      return list.sort((a, b) => forYouScore(b, ctx) - forYouScore(a, ctx));
  }
}
