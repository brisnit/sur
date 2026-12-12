"use client";

import Link from "next/link";
import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { AthleteCard } from "@/components/cards";
import { Photo } from "@/components/media/Photo";
import { FollowButton } from "@/components/ui/Actions";
import { Reveal } from "@/components/ui/Reveal";
import { athletes } from "@/content/athletes";
import { locationBySlug, locations, sportBySlug } from "@/content/places";
import { films } from "@/content/watch";

const TIERS = [
  ["all", "Everyone"],
  ["pro", "Pros"],
  ["emerging", "Emerging talent"],
  ["local-legend", "Local legends"],
  ["creator", "Creators"],
] as const;

export function AthleteDirectory() {
  const [q, setQ] = useState("");
  const [sport, setSport] = useState("all");
  const [loc, setLoc] = useState("all");
  const [tier, setTier] = useState("all");
  const sportsAvailable = [...new Set(athletes.map((a) => a.sport))];
  const list = useMemo(
    () =>
      athletes.filter(
        (a) =>
          (sport === "all" || a.sport === sport) &&
          (loc === "all" || a.homeLocation === loc) &&
          (tier === "all" || a.tier === tier) &&
          (!q || `${a.name} ${a.discipline} ${a.hometown}`.toLowerCase().includes(q.toLowerCase())),
      ),
    [q, sport, loc, tier],
  );
  const featured = athletes[0];
  const featuredFilm = films.find((f) => f.athletes.includes(featured.slug));

  return (
    <>
      <section className="relative overflow-hidden bg-espresso text-paper">
        <div className="grid lg:grid-cols-2">
          <div className="container-x flex flex-col justify-end pb-12 pt-[calc(var(--nav-h)+4rem)] lg:pb-20">
            <p className="label text-sunrise">The Sur Crew</p>
            <h1 className="display display-xl mt-4 leading-[0.8]">
              Meet
              <br />
              the crew
            </h1>
            <p className="mt-6 max-w-md text-paper/75">Pros, emerging talent, local legends, photographers and filmmakers. Follow them, watch them, drink what they drink.</p>
            <p className="label mt-6 text-paper/50">All profiles are fictional demonstration content. No sponsorships implied.</p>
          </div>
          <Link href={`/athletes/${featured.slug}`} className="group relative block min-h-[60svh]">
            <Photo id={featured.hero} alt="" className="absolute inset-0" imgClassName="img-zoom" preload sizes="(min-width:1024px) 50vw, 100vw" />
            <div className="scrim-b absolute inset-0" />
            <div className="absolute inset-x-0 bottom-0 p-6 md:p-10">
              <p className="label text-paper/75">Featured athlete</p>
              <p className="display display-m mt-2">{featured.name}</p>
              {featuredFilm && <p className="mt-2 text-sm text-paper/80">Latest: {featuredFilm.title}</p>}
            </div>
          </Link>
        </div>
      </section>

      <section className="container-x py-12" aria-label="Athlete directory">
        <div className="grid gap-4 border-b rule pb-6 lg:grid-cols-[1fr_auto] lg:items-end">
          <div className="space-y-3">
            <div className="scrollbar-none -mx-[var(--gutter)] flex gap-2 overflow-x-auto px-[var(--gutter)]" role="toolbar" aria-label="Filter by tier">
              {TIERS.map(([k, label]) => (
                <button key={k} className="chip" aria-pressed={tier === k} onClick={() => setTier(k)}>
                  {label}
                </button>
              ))}
            </div>
            <div className="scrollbar-none -mx-[var(--gutter)] flex gap-2 overflow-x-auto px-[var(--gutter)]" role="toolbar" aria-label="Filter by sport">
              <button className="chip" aria-pressed={sport === "all"} onClick={() => setSport("all")}>
                All sports
              </button>
              {sportsAvailable.map((s) => (
                <button key={s} className="chip" aria-pressed={sport === s} onClick={() => setSport(s)}>
                  {sportBySlug(s)?.name}
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-2">
            <label className="relative flex-1 lg:w-64">
              <span className="sr-only">Search athletes</span>
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search the crew" className="field pl-9" />
            </label>
            <label>
              <span className="sr-only">Filter by home café</span>
              <select value={loc} onChange={(e) => setLoc(e.target.value)} className="field">
                <option value="all">All locals</option>
                {locations.map((l) => (
                  <option key={l.slug} value={l.slug}>
                    {l.shortName}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
        <p className="label mt-4 text-muted" aria-live="polite">
          {list.length} {list.length === 1 ? "athlete" : "athletes"}
        </p>
        <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
          {list.map((a, i) => (
            <Reveal key={a.slug} delay={(i % 4) * 0.05}>
              <AthleteCard athlete={a} />
              <div className="mt-3 flex items-center justify-between gap-2">
                <p className="label truncate text-muted">Local: {locationBySlug(a.homeLocation)?.shortName}</p>
                <FollowButton followKey={`athlete:${a.slug}`} name={a.name} className="btn-sm" />
              </div>
            </Reveal>
          ))}
        </div>
        {list.length === 0 && (
          <div className="py-20 text-center">
            <p className="display display-s">No one matches that.</p>
            <button
              className="btn btn-ghost mt-6"
              onClick={() => {
                setQ("");
                setSport("all");
                setLoc("all");
                setTier("all");
              }}
            >
              Clear filters
            </button>
          </div>
        )}
      </section>

      <section className="container-x border-t rule py-14" aria-labelledby="activity">
        <h2 id="activity" className="label-lg mb-6">
          Latest activity
        </h2>
        <ul className="grid gap-4 md:grid-cols-3">
          {films
            .filter((f) => f.athletes.length)
            .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
            .slice(0, 6)
            .map((f) => {
              const a = athletes.find((x) => f.athletes.includes(x.slug))!;
              return (
                <li key={f.slug}>
                  <Link href={`/watch/${f.slug}`} className="group flex gap-4 border-t rule pt-4">
                    <Photo id={f.poster} alt="" className="h-20 w-28 shrink-0" sizes="112px" />
                    <span>
                      <span className="label text-accent-text">{a.name}</span>
                      <span className="block font-semibold leading-snug group-hover:underline">{f.title}</span>
                      <span className="label text-muted">New film · {f.runtimeLabel}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
        </ul>
      </section>
    </>
  );
}
