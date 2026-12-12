"use client";

import Link from "next/link";
import { Play } from "lucide-react";
import { useMemo, useState } from "react";
import { FilmCard } from "@/components/cards";
import { Photo } from "@/components/media/Photo";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHead } from "@/components/ui/SectionHead";
import { SeriesMark } from "@/components/watch/SeriesMark";
import { films, series, shorts, videoBySlug, watchCategories } from "@/content/watch";
import { useDemo, useHydrated } from "@/lib/store";

export function WatchHero() {
  const film = videoBySlug("cold-water-notes")!;
  return (
    <section className="relative h-[92svh] min-h-[560px] overflow-hidden bg-espresso text-paper">
      <Photo id={film.poster} alt="" className="absolute inset-0" preload sizes="100vw" />
      <div className="grain absolute inset-0 overflow-hidden" aria-hidden />
      <div className="scrim-full absolute inset-0" />
      <div className="container-x relative flex h-full flex-col justify-end pb-[calc(var(--tab-h)+3rem)] lg:pb-16">
        <p className="display text-[clamp(5rem,22vw,22rem)] leading-[0.75] text-paper/95" aria-hidden>
          Sur TV
        </p>
        <h1 className="sr-only">Sur TV — Sur&apos;s original adventure films</h1>
        <div className="mt-6 grid gap-6 border-t border-white/20 pt-6 md:grid-cols-[1fr_auto] md:items-end">
          <div>
            <p className="label text-sunrise">New · The Sur Sessions · Ep 1</p>
            <h2 className="display display-m mt-2">{film.title}</h2>
            <p className="mt-2 max-w-xl text-paper/80">{film.dek}</p>
          </div>
          <Link href={`/watch/${film.slug}`} className="btn btn-light self-start md:self-end">
            <Play className="h-4 w-4 fill-current" /> Watch now · {film.runtimeLabel}
          </Link>
        </div>
      </div>
    </section>
  );
}

export function ContinueWatching() {
  const s = useDemo();
  const hydrated = useHydrated();
  if (!hydrated) return null;
  const items = Object.entries(s.watch)
    .filter(([, w]) => !w.completed && w.position > 1)
    .sort((a, b) => b[1].updatedAt.localeCompare(a[1].updatedAt))
    .map(([slug]) => videoBySlug(slug))
    .filter((v) => v?.kind === "film");
  const saved = s.saved.filter((k) => k.startsWith("video:")).map((k) => videoBySlug(k.slice(6))).filter(Boolean);
  if (!items.length && !saved.length) return null;
  return (
    <section className="container-x pt-14" aria-labelledby="continue">
      <div className="grid gap-10 lg:grid-cols-2">
        {items.length > 0 && (
          <div>
            <h2 id="continue" className="label-lg mb-4">
              Continue watching
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {items.slice(0, 2).map((v) => (
                <FilmCard key={v!.slug} video={v!} size="s" />
              ))}
            </div>
          </div>
        )}
        {saved.length > 0 && (
          <div>
            <h2 className="label-lg mb-4">Saved for later</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {saved.slice(0, 2).map((v) => (
                <FilmCard key={v!.slug} video={v!} size="s" />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export function SeriesRail() {
  return (
    <section className="py-16 md:py-24" aria-labelledby="series">
      <div className="container-x">
        <SectionHead kicker="Original series" title="Seven ways to tell a story" />
      </div>
      <div className="snap-row mt-10 gap-3 px-[var(--gutter)] [grid-auto-columns:82%] sm:[grid-auto-columns:46%] lg:[grid-auto-columns:31%]">
        {series.map((s) => {
          const count = films.filter((f) => f.series === s.slug).length;
          return (
            <Link key={s.slug} href={`/watch/series/${s.slug}`} className="group relative block aspect-[4/5] overflow-hidden bg-espresso text-paper">
              <Photo id={s.image} alt="" className="absolute inset-0 opacity-70 transition-opacity duration-700 group-hover:opacity-90" imgClassName="img-zoom" sizes="(min-width:1024px) 31vw, 80vw" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/20" />
              <div className="absolute inset-0 flex flex-col justify-between p-5">
                <span className="label text-paper/75">
                  {count} {count === 1 ? "episode" : "episodes"}
                </span>
                <div>
                  <SeriesMark series={s} size="s" />
                  <p className="mt-3 text-sm text-paper/80">{s.logline}</p>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

export function FilmBrowser() {
  const [cat, setCat] = useState("All");
  const cats = ["All", ...watchCategories.filter((c) => films.some((f) => f.categories.includes(c)))];
  const list = useMemo(() => (cat === "All" ? films : films.filter((f) => f.categories.includes(cat))), [cat]);
  return (
    <section className="container-x pb-20" aria-labelledby="browse">
      <SectionHead kicker="Browse" title="All films" />
      <div className="scrollbar-none -mx-[var(--gutter)] mt-8 flex gap-2 overflow-x-auto px-[var(--gutter)] pb-1" role="toolbar" aria-label="Filter films by category">
        {cats.map((c) => (
          <button key={c} className="chip" aria-pressed={cat === c} onClick={() => setCat(c)}>
            {c}
          </button>
        ))}
      </div>
      <p className="label mt-4 text-muted" aria-live="polite">
        {list.length} {list.length === 1 ? "film" : "films"}
      </p>
      <div className="mt-6 grid gap-x-4 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((v, i) => (
          <Reveal key={v.slug} delay={(i % 3) * 0.05}>
            <FilmCard video={v} size="m" shared />
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function ShortsTeaser() {
  return (
    <section className="theme-ink py-16 md:py-24" aria-labelledby="shorts">
      <div className="container-x">
        <SectionHead kicker="Short clips" title="Quick ones" href="/watch/shorts" linkLabel="Open the feed">
          Swipe through sessions, rituals and wipeouts. Vertical, fast, made for the parking lot.
        </SectionHead>
      </div>
      <div className="snap-row mt-10 gap-2 px-[var(--gutter)] [grid-auto-columns:42%] sm:[grid-auto-columns:26%] lg:[grid-auto-columns:15%]">
        {shorts.map((v) => (
          <Link key={v.slug} href={`/watch/shorts?v=${v.slug}`} className="group relative block aspect-[9/16] overflow-hidden bg-black">
            <Photo id={v.poster} alt="" className="absolute inset-0" imgClassName="img-zoom" sizes="(min-width:1024px) 15vw, 42vw" />
            <div className="scrim-b absolute inset-0" />
            <div className="absolute inset-x-0 bottom-0 p-3">
              <p className="label text-paper/70">{v.runtimeLabel}</p>
              <p className="mt-1 text-sm font-semibold leading-tight text-paper">{v.title}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
