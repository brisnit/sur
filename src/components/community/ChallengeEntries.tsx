"use client";

import Link from "next/link";
import { PostCard } from "@/components/cards";
import { communityPosts } from "@/content/community";
import { allPosts, useDemo, useHydrated } from "@/lib/store";
import type { Challenge } from "@/lib/types";
import { isPubliclyListed } from "@/lib/visibility";

export function ChallengeEntries({ challenge }: { challenge: Challenge }) {
  const s = useDemo();
  const hydrated = useHydrated();
  const posts = hydrated ? allPosts(s) : communityPosts;
  const entries = posts.filter((p) => p.challenge === challenge.slug && isPubliclyListed(p) && !s.blocked.includes(p.author));
  const mine = hydrated ? s.myPosts.filter((p) => p.challenge === challenge.slug).map((p) => allPosts(s).find((x) => x.id === p.id)!) : [];
  const byId = new Map(posts.map((p) => [p.id, p]));

  return (
    <>
      {mine.length > 0 && (
        <section className="container-x pt-12" aria-labelledby="mine">
          <h2 id="mine" className="label-lg mb-3">
            Your entry
          </h2>
          <ul className="space-y-2">
            {mine.map((p) => (
              <li key={p.id}>
                <Link href={`/lineup/post/${p.id}`} className="flex items-center justify-between gap-3 rounded-sm border border-line-strong p-4 hover:border-ink">
                  <span className="truncate">{p.caption}</span>
                  <span className={`label shrink-0 rounded-full px-2 py-1 ${p.status === "approved" ? "bg-kelp text-paper" : "bg-lowers/40"}`}>{p.status === "approved" ? "Live" : p.status === "changes_requested" ? "Changes requested" : p.status === "rejected" ? "Not approved" : "In review"}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      {challenge.results && (
        <section className="container-x pt-12" aria-labelledby="results">
          <h2 id="results" className="display display-m mb-6">
            Results
          </h2>
          <ol className="grid gap-4 md:grid-cols-3">
            {challenge.results.map((r) => {
              const p = byId.get(r.postId);
              return p && isPubliclyListed(p) ? (
                <li key={r.place}>
                  <p className="label mb-2 text-accent-text">{r.place}</p>
                  <PostCard post={p} />
                </li>
              ) : null;
            })}
          </ol>
        </section>
      )}
      <section className="container-x py-12" aria-labelledby="entries">
        <h2 id="entries" className="label-lg mb-6">
          Entries · {entries.length}
        </h2>
        {entries.length ? (
          <div className="columns-2 gap-4 md:columns-3 lg:columns-4 [&>*]:mb-8">
            {entries.map((p) => (
              <PostCard key={p.id} post={p} />
            ))}
          </div>
        ) : (
          <p className="text-muted">No approved entries yet.</p>
        )}
      </section>
    </>
  );
}
