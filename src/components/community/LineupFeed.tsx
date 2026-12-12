"use client";

import { ArrowRight, Plus, Trophy } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { PostCard } from "@/components/cards";
import { Photo } from "@/components/media/Photo";
import { DaysLeft } from "@/components/ui/DaysLeft";
import { challenges, communityPosts } from "@/content/community";
import { locationBySlug, sports } from "@/content/places";
import { FEEDS, feedLabels, feedPosts, type Feed } from "@/lib/feeds";
import { allPosts, useDemo, useHydrated } from "@/lib/store";
import type { SportSlug } from "@/lib/types";

const EMPTY: Record<Feed, { title: string; body: string; href: string; cta: string }> = {
  "for-you": { title: "Nothing here yet", body: "Follow a few people and pick your interests to tune this feed.", href: "/onboarding", cta: "Pick interests" },
  following: { title: "You're not following anyone in this mix", body: "Follow members and athletes to see their sessions here first.", href: "/athletes", cta: "Find people to follow" },
  local: { title: "Quiet around here", body: "No recent sessions near your café. Be the first.", href: "/lineup/drop", cta: "Drop a session" },
  trending: { title: "Nothing trending", body: "Check back after the morning session.", href: "/lineup?feed=latest", cta: "See latest" },
  latest: { title: "No posts yet", body: "Be the first to drop a session.", href: "/lineup/drop", cta: "Drop a session" },
  "staff-picks": { title: "No staff picks in this mix", body: "Try another sport.", href: "/lineup", cta: "Back to For You" },
  featured: { title: "No featured sessions in this mix", body: "Recognitions are awarded weekly by the Sur team.", href: "/lineup/challenges", cta: "See challenges" },
};

export function LineupFeed() {
  const s = useDemo();
  const hydrated = useHydrated();
  const params = useSearchParams();
  const router = useRouter();
  const feed = (FEEDS as readonly string[]).includes(params.get("feed") ?? "") ? (params.get("feed") as Feed) : "for-you";
  const sport = (params.get("sport") as SportSlug | null) ?? null;
  const [now, setNow] = useState(0);
  useEffect(() => setNow(Date.now()), []);

  const posts = useMemo(() => {
    const source = hydrated ? allPosts(s) : communityPosts;
    return feedPosts(source, feed, {
      now: now || Date.parse("2026-12-11T16:00:00Z"),
      interests: s.profile.interests,
      follows: s.follows,
      blocked: s.blocked,
      cafe: s.cafeLocation,
      sport,
    });
  }, [hydrated, s, feed, sport, now]);

  const go = (f: Feed, sp: SportSlug | null = sport) => {
    const q = new URLSearchParams();
    if (f !== "for-you") q.set("feed", f);
    if (sp) q.set("sport", sp);
    router.replace(`/lineup${q.size ? `?${q}` : ""}`, { scroll: false });
  };

  const open = challenges.filter((c) => c.status === "open");
  const cafe = locationBySlug(s.cafeLocation);

  return (
    <>
      <header className="container-x pb-6 pt-8 md:pt-12">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="label text-accent-text">Community</p>
            <h1 className="display display-xl mt-2 leading-[0.8]">The Lineup</h1>
            <p className="lede mt-3 max-w-lg">Sessions, rituals and wipeouts from the people who drink our coffee. Every post is reviewed before it goes live.</p>
          </div>
          <Link href="/lineup/drop" className="btn btn-primary">
            <Plus className="h-4 w-4" /> Drop a session
          </Link>
        </div>
      </header>

      {/* challenges rail */}
      <section aria-labelledby="ch" className="container-x">
        <div className="flex items-baseline justify-between">
          <h2 id="ch" className="label-lg flex items-center gap-2">
            <Trophy className="h-4 w-4 text-accent-text" aria-hidden /> Open challenges
          </h2>
          <Link href="/lineup/challenges" className="label link-u">
            All challenges
          </Link>
        </div>
        <ul className="snap-row scrollbar-none -mx-[var(--gutter)] mt-3 flex gap-3 overflow-x-auto px-[var(--gutter)] pb-2">
          {open.map((c) => (
            <li key={c.slug} className="w-[78%] shrink-0 snap-start sm:w-[340px]">
              <Link href={`/lineup/challenges/${c.slug}`} className="group relative flex h-40 items-end overflow-hidden rounded-sm bg-espresso p-4 text-paper">
                <Photo id={c.image} alt="" className="absolute inset-0 opacity-70" imgClassName="img-zoom" sizes="340px" />
                <span className="absolute inset-0 bg-gradient-to-t from-espresso/90 to-transparent" />
                <span className="relative">
                  <span className="label text-sunrise">
                    <DaysLeft deadline={c.deadline} />
                  </span>
                  <span className="display mt-1 block text-3xl leading-none">{c.title}</span>
                  <span className="mt-1 block text-sm text-paper/80">{c.tagline}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* tabs */}
      <div className="sticky top-[var(--nav-h)] z-20 mt-8 border-y rule bg-[var(--bg)]/95 backdrop-blur">
        <div className="container-x">
          <nav aria-label="Feeds" className="scrollbar-none -mx-[var(--gutter)] overflow-x-auto px-[var(--gutter)]">
            <ul className="flex gap-6">
              {FEEDS.map((f) => (
                <li key={f}>
                  <button type="button" onClick={() => go(f)} aria-current={feed === f ? "page" : undefined} className={`label-lg relative whitespace-nowrap py-4 transition-colors ${feed === f ? "text-[var(--fg)]" : "text-muted hover:text-[var(--fg)]"}`}>
                    {feedLabels[f]}
                    {feed === f && <span className="absolute inset-x-0 bottom-0 h-0.5 bg-sunrise" aria-hidden />}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>

      <div className="container-x pb-20 pt-5">
        <div className="scrollbar-none -mx-[var(--gutter)] overflow-x-auto px-[var(--gutter)]">
          <ul className="flex gap-2" aria-label="Filter by sport">
            <li>
              <button type="button" className="chip" aria-pressed={!sport} onClick={() => go(feed, null)}>
                All sports
              </button>
            </li>
            {sports.map((sp) => (
              <li key={sp.slug}>
                <button type="button" className="chip whitespace-nowrap" aria-pressed={sport === sp.slug} onClick={() => go(feed, sp.slug)}>
                  {sp.name}
                </button>
              </li>
            ))}
          </ul>
        </div>
        {feed === "local" && cafe && (
          <p className="mt-4 text-sm text-muted">
            Sessions around {cafe.shortName}, by general region only. <Link href="/order" className="underline">Change your café</Link>.
          </p>
        )}
        {feed === "for-you" && <p className="mt-4 text-xs text-muted">Ranked by your interests, who you follow, community stoke and recognitions. No paid placement.</p>}

        {posts.length ? (
          <div className="mt-6 columns-2 gap-4 md:columns-3 lg:columns-4 [&>*]:mb-8">
            {posts.map((p, i) => (
              <PostCard key={p.id} post={p} priority={i < 4} />
            ))}
          </div>
        ) : (
          <div className="mt-10 rounded-sm border border-dashed border-line-strong p-10 text-center">
            <p className="display text-4xl">{EMPTY[feed].title}</p>
            <p className="mx-auto mt-2 max-w-sm text-muted">{EMPTY[feed].body}</p>
            <Link href={EMPTY[feed].href} className="btn btn-ghost mt-6">
              {EMPTY[feed].cta} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
