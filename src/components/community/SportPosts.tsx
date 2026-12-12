"use client";

import Link from "next/link";
import { useMemo } from "react";
import { PostCard } from "@/components/cards";
import { communityPosts } from "@/content/community";
import { allPosts, useDemo, useHydrated } from "@/lib/store";
import type { SportSlug } from "@/lib/types";
import { isPubliclyListed } from "@/lib/visibility";

export function SportPosts({ sport }: { sport: SportSlug }) {
  const s = useDemo();
  const hydrated = useHydrated();
  const posts = useMemo(() => (hydrated ? allPosts(s) : communityPosts).filter((p) => isPubliclyListed(p) && p.sport === sport && !s.blocked.includes(p.author)), [s, hydrated, sport]);
  if (!posts.length)
    return (
      <p className="text-muted">
        Nobody has posted yet. <Link href="/lineup/drop" className="underline">Be the first.</Link>
      </p>
    );
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
      {posts.slice(0, 8).map((p) => (
        <PostCard key={p.id} post={p} />
      ))}
    </div>
  );
}
