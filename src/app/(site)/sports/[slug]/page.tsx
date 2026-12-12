import { Suspense } from "react";
import { Immersive } from "@/components/shell/AppShell";
import { DetailSkeleton } from "@/components/ui/PageSkeleton";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AthleteCard, EventRow, FilmCard, StoryCard } from "@/components/cards";
import { SportPosts } from "@/components/community/SportPosts";
import { Photo } from "@/components/media/Photo";
import { athletes } from "@/content/athletes";
import { events } from "@/content/events";
import { sportBySlug, sports } from "@/content/places";
import { stories } from "@/content/stories";
import { videos } from "@/content/watch";

export function generateStaticParams() {
  return sports.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/sports/[slug]">): Promise<Metadata> {
  const s = sportBySlug((await params).slug);
  return s ? { title: s.name, description: s.tagline } : {};
}

async function SportPageBody({ params }: { params: PageProps<"/sports/[slug]">["params"] }) {
  const sp = sportBySlug((await params).slug);
  if (!sp) notFound();
  const vids = videos.filter((v) => v.sport === sp.slug);
  const filmsFor = vids.filter((v) => v.kind === "film");
  const crew = athletes.filter((a) => a.sport === sp.slug);
  const evs = events.filter((e) => e.sport === sp.slug && !e.recap);
  const reads = stories.filter((s) => s.sport === sp.slug);
  return (
    <>
      <section className="relative flex min-h-[80svh] items-end overflow-hidden bg-espresso text-paper">
        <Photo id={sp.image} alt="" className="absolute inset-0" preload sizes="100vw" />
        <div className="scrim-full absolute inset-0" />
        <div className="container-x relative pb-[calc(var(--tab-h)+2rem)] pt-40 lg:pb-14">
          <p className="label text-sunrise">{sp.verb}</p>
          <h1 className="display display-xl leading-[0.8]">{sp.name}</h1>
          <p className="serif mt-4 text-2xl italic text-paper/85">{sp.tagline}</p>
        </div>
      </section>
      {filmsFor.length > 0 && (
        <section className="container-x py-14">
          <h2 className="label-lg mb-6">Films</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {filmsFor.map((f) => (
              <FilmCard key={f.slug} video={f} size="m" />
            ))}
          </div>
        </section>
      )}
      {crew.length > 0 && (
        <section className="container-x py-10">
          <h2 className="label-lg mb-6">Athletes</h2>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {crew.map((a) => (
              <AthleteCard key={a.slug} athlete={a} />
            ))}
          </div>
        </section>
      )}
      <section className="theme-sand py-14">
        <div className="container-x">
          <h2 className="label-lg mb-6">From The Lineup</h2>
          <SportPosts sport={sp.slug} />
        </div>
      </section>
      {(evs.length > 0 || reads.length > 0) && (
        <section className="container-x grid gap-12 py-14 lg:grid-cols-2">
          {evs.length > 0 && (
            <div>
              <h2 className="label-lg mb-2">Events</h2>
              {evs.map((e) => (
                <EventRow key={e.slug} event={e} compact />
              ))}
            </div>
          )}
          {reads.length > 0 && (
            <div>
              <h2 className="label-lg mb-2">Stories</h2>
              {reads.map((s) => (
                <StoryCard key={s.slug} story={s} variant="row" />
              ))}
            </div>
          )}
        </section>
      )}
    </>
  );
}

export default function SportPage({ params }: PageProps<"/sports/[slug]">) {
  return (
    <>
      <Immersive />
      <Suspense fallback={<DetailSkeleton />}>
        <SportPageBody params={params} />
      </Suspense>
    </>
  );
}
