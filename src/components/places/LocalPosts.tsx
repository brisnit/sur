"use client";

import Link from "next/link";
import { PostCard } from "@/components/cards";
import { communityPosts } from "@/content/community";
import { feedPosts } from "@/lib/feeds";
import { allPosts, useDemo, useHydrated } from "@/lib/store";

export function LocalPosts({ cafe }: { cafe: string }) {
  const s = useDemo();
  const hydrated = useHydrated();
  const posts = feedPosts(hydrated ? allPosts(s) : communityPosts, "local", { now: Date.parse("2026-12-11T16:00:00Z"), interests: [], follows: [], blocked: hydrated ? s.blocked : [], cafe }).slice(0, 4);
  if (!posts.length)
    return (
      <p className="text-muted">
        No local sessions yet. <Link href="/lineup/drop" className="underline">Drop one.</Link>
      </p>
    );
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
      {posts.map((p) => (
        <PostCard key={p.id} post={p} />
      ))}
    </div>
  );
}
