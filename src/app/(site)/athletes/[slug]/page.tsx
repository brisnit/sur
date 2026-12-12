import { Suspense } from "react";
import { Immersive } from "@/components/shell/AppShell";
import { DetailSkeleton } from "@/components/ui/PageSkeleton";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import { AskQuestion, AthleteSessions, RitualCard } from "@/components/athletes/AthleteClient";
import { EventRow, FilmCard, ProductCard } from "@/components/cards";
import { Comments } from "@/components/community/Comments";
import { Photo } from "@/components/media/Photo";
import { FollowButton, ShareButton } from "@/components/ui/Actions";
import { Reveal } from "@/components/ui/Reveal";
import { athleteBySlug, athletes } from "@/content/athletes";
import { events } from "@/content/events";
import { locationBySlug, sportBySlug } from "@/content/places";
import { productBySlug } from "@/content/products";
import { films } from "@/content/watch";

export function generateStaticParams() {
  return athletes.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps<"/athletes/[slug]">): Promise<Metadata> {
  const a = athleteBySlug((await params).slug);
  return a ? { title: `${a.name} — The Sur Crew`, description: a.pullQuote } : {};
}

async function AthletePageBody({ params }: { params: PageProps<"/athletes/[slug]">["params"] }) {
  const { slug } = await params;
  const a = athleteBySlug(slug);
  if (!a) notFound();
  const sport = sportBySlug(a.sport);
  const local = locationBySlug(a.homeLocation)!;
  const theirFilms = films.filter((f) => f.athletes.includes(a.slug));
  const theirEvents = events.filter((e) => e.athletes.includes(a.slug) && !e.recap);
  const products = a.recommendedProducts.map(productBySlug).filter((p) => p !== undefined);
  const [first, ...rest] = a.name.split(" ");
  const others = athletes.filter((x) => x.slug !== a.slug).slice(0, 4);

  return (
    <>
      {/* full-bleed hero — portrait morphs in from the directory */}
      <section className="relative h-[100svh] min-h-[640px] overflow-hidden bg-espresso text-paper">
        <ViewTransition name={`athlete-${a.slug}`}>
          <Photo id={a.portrait} alt={`${a.name}, ${a.discipline}`} className="absolute inset-0" position={a.portraitPosition} preload sizes="100vw" />
        </ViewTransition>
        <div className="grain absolute inset-0 overflow-hidden" aria-hidden />
        <div className="scrim-full absolute inset-0" />
        <div className="container-x relative flex h-full flex-col justify-end pb-[calc(var(--tab-h)+3rem)] lg:pb-16">
          <p className="label text-paper/80">
            {sport?.name} · {a.discipline}
          </p>
          <h1 className="display display-xl mt-3 leading-[0.8]">
            <span className="block">{first}</span>
            <span className="block text-sunrise">{rest.join(" ")}</span>
          </h1>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <FollowButton followKey={`athlete:${a.slug}`} name={a.name} tone="light" />
            <ShareButton title={a.name} path={`/athletes/${a.slug}`} className="bg-white/10" />
            <span className="label ml-1 text-paper/70">{a.hometown}</span>
          </div>
          <p className="label mt-6 inline-flex w-fit items-center gap-2 rounded-full bg-black/40 px-3 py-1.5 text-paper/80 backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-lowers" /> Fictional demonstration athlete — not a real person or sponsorship
          </p>
        </div>
      </section>

      {/* quote + bio */}
      <section className="container-x grid gap-12 py-16 md:py-24 lg:grid-cols-12">
        <Reveal className="lg:col-span-7">
          <blockquote className="serif text-[clamp(2rem,4.5vw,3.75rem)] italic leading-[1.05]">“{a.pullQuote}”</blockquote>
        </Reveal>
        <div className="lg:col-span-5">
          {a.bio.map((p, i) => (
            <p key={i} className={`${i === 0 ? "lede" : "mt-4 text-muted"}`}>
              {p}
            </p>
          ))}
          <dl className="mt-8 grid grid-cols-3 border-t border-line-strong pt-5">
            {a.stats.map((s) => (
              <div key={s.label}>
                <dt className="label text-muted">{s.label}</dt>
                <dd className="numeral mt-2 text-5xl">{s.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <RitualCard slug={a.slug} />

      {/* highlights */}
      <section className="container-x grid gap-10 py-16 md:grid-cols-12 md:py-24">
        <div className="md:col-span-4">
          <p className="label text-accent-text">Career highlights</p>
          <h2 className="display display-m mt-3">The story so far</h2>
        </div>
        <ol className="md:col-span-8">
          {a.highlights.map((h) => (
            <li key={h.year + h.title} className="grid grid-cols-[5rem_1fr] items-baseline gap-4 border-t rule py-4 md:grid-cols-[8rem_1fr]">
              <span className="numeral text-5xl md:text-6xl">{h.year}</span>
              <span className="text-lg font-medium">{h.title}</span>
            </li>
          ))}
        </ol>
      </section>

      {theirFilms.length > 0 && (
        <section className="theme-ink py-16 md:py-20">
          <div className="container-x">
            <h2 className="label-lg mb-6">Latest films</h2>
            <div className="grid gap-4 md:grid-cols-2">
              {theirFilms.slice(0, 2).map((f, i) => (
                <FilmCard key={f.slug} video={f} size={i === 0 ? "l" : "l"} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="container-x py-16 md:py-20">
        <h2 className="label-lg mb-6">Recent sessions from The Lineup</h2>
        <AthleteSessions slug={a.slug} />
      </section>

      <section className="container-x grid gap-12 border-t rule py-16 lg:grid-cols-2">
        <div>
          <h2 className="label-lg mb-2">Upcoming with {first}</h2>
          {theirEvents.length ? theirEvents.map((e) => <EventRow key={e.slug} event={e} compact />) : <p className="mt-4 text-muted">No upcoming events. Follow to hear first.</p>}
        </div>
        <div>
          <h2 className="label-lg mb-4">{first}&rsquo;s local</h2>
          <Link href={`/locations/${local.slug}`} className="group grid grid-cols-[140px_1fr] gap-4">
            <Photo id={local.image} alt="" className="aspect-square" imgClassName="img-zoom" sizes="140px" />
            <span>
              <span className="display display-s block group-hover:underline">{local.shortName}</span>
              <span className="mt-1 block text-sm text-muted">
                {local.address}, {local.city}
              </span>
              <span className="label mt-2 block text-muted">{local.hours}</span>
            </span>
          </Link>
        </div>
      </section>

      {products.length > 0 && (
        <section className="theme-sand py-16">
          <div className="container-x">
            <h2 className="label-lg mb-6">In {first}&rsquo;s bag</h2>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {products.map((p) => (
                <ProductCard key={p.slug} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="container-x grid gap-12 py-16 md:py-20 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <h2 className="label-lg">Community questions</h2>
          <dl className="mt-6 space-y-6">
            {a.questions.map((q) => (
              <div key={q.q} className="border-t rule pt-4">
                <dt className="font-semibold">{q.q}</dt>
                <dd className="serif mt-2 text-2xl italic leading-snug">“{q.a}”</dd>
              </div>
            ))}
          </dl>
          <AskQuestion name={a.name} />
          <div className="mt-8">
            <Comments threadKey={`ask:${a.name}`} title="Your questions" />
          </div>
        </div>
        <aside className="lg:col-span-5">
          <h2 className="label-lg mb-4">Elsewhere</h2>
          <ul className="space-y-2">
            {a.social.map((s) => (
              <li key={s.handle} className="flex justify-between border-t rule py-3">
                <span className="text-muted">{s.label}</span>
                <span className="font-medium">{s.handle}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-muted">Demo handles — not linked to real accounts.</p>
          <h2 className="label-lg mb-4 mt-12">More of the crew</h2>
          <ul className="grid grid-cols-2 gap-3">
            {others.map((o) => (
              <li key={o.slug}>
                <Link href={`/athletes/${o.slug}`} className="group block">
                  <Photo id={o.portrait} alt="" className="aspect-[4/5]" imgClassName="img-zoom duotone" sizes="200px" position={o.portraitPosition} />
                  <span className="mt-2 block font-semibold group-hover:underline">{o.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </aside>
      </section>
    </>
  );
}

export default function AthletePage({ params }: PageProps<"/athletes/[slug]">) {
  return (
    <>
      <Immersive />
      <Suspense fallback={<DetailSkeleton />}>
        <AthletePageBody params={params} />
      </Suspense>
    </>
  );
}
