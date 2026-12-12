import { Suspense } from "react";
import { Immersive } from "@/components/shell/AppShell";
import { DetailSkeleton } from "@/components/ui/PageSkeleton";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Play } from "lucide-react";
import { Photo } from "@/components/media/Photo";
import { SeriesMark } from "@/components/watch/SeriesMark";
import { films, series, seriesBySlug } from "@/content/watch";

export function generateStaticParams() {
  return series.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/watch/series/[slug]">): Promise<Metadata> {
  const s = seriesBySlug((await params).slug);
  return s ? { title: s.title, description: s.logline } : {};
}

async function SeriesPageBody({ params }: { params: PageProps<"/watch/series/[slug]">["params"] }) {
  const s = seriesBySlug((await params).slug);
  if (!s) notFound();
  const eps = films.filter((f) => f.series === s.slug).sort((a, b) => (a.episode ?? 0) - (b.episode ?? 0));
  const others = series.filter((x) => x.slug !== s.slug);
  return (
    <div className="theme-ink">
      <section className="relative flex min-h-[86svh] items-end overflow-hidden">
        <Photo id={s.image} alt="" className="absolute inset-0 opacity-75" preload sizes="100vw" />
        <div className="grain absolute inset-0 overflow-hidden" aria-hidden />
        <div className="absolute inset-0 bg-gradient-to-t from-espresso via-espresso/50 to-black/30" />
        <div className="container-x relative pb-14 pt-40">
          <p className="label mb-6 text-paper/75">Sur TV · Original series</p>
          <h1>
            <SeriesMark series={s} size="l" />
          </h1>
          <p className="serif mt-6 max-w-2xl text-2xl italic text-paper/90 md:text-3xl">{s.logline}</p>
          <p className="mt-4 max-w-xl text-paper/75">{s.description}</p>
          {eps[0] && (
            <Link href={`/watch/${eps[0].slug}`} className="btn btn-light mt-8">
              <Play className="h-4 w-4 fill-current" /> Start with Episode {eps[0].episode}
            </Link>
          )}
        </div>
      </section>
      <section className="container-x py-14" aria-labelledby="episodes">
        <h2 id="episodes" className="label-lg">
          Episodes · {eps.length}
        </h2>
        <ol className="mt-6">
          {eps.map((e) => (
            <li key={e.slug}>
              <Link href={`/watch/${e.slug}`} className="group grid grid-cols-[4rem_1fr] items-center gap-4 border-t rule py-5 md:grid-cols-[6rem_280px_1fr_auto] md:gap-8">
                <span className="numeral text-6xl md:text-8xl" style={{ color: s.accent }}>
                  {String(e.episode).padStart(2, "0")}
                </span>
                <Photo id={e.poster} alt="" className="col-span-2 aspect-video md:col-span-1" imgClassName="img-zoom" sizes="280px" />
                <span className="col-span-2 md:col-span-1">
                  <span className="display display-s block group-hover:underline">{e.title}</span>
                  <span className="mt-1 block text-muted">{e.dek}</span>
                </span>
                <span className="label hidden text-muted md:block">{e.runtimeLabel}</span>
              </Link>
            </li>
          ))}
        </ol>
      </section>
      <section className="container-x border-t rule py-14">
        <h2 className="label-lg mb-6">More series</h2>
        <ul className="grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
          {others.map((o) => (
            <li key={o.slug}>
              <Link href={`/watch/series/${o.slug}`} className="block hover:opacity-80">
                <SeriesMark series={o} size="s" />
                <span className="mt-1 block text-sm text-muted">{o.logline}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export default function SeriesPage({ params }: PageProps<"/watch/series/[slug]">) {
  return (
    <>
      <Immersive />
      <Suspense fallback={<DetailSkeleton />}>
        <SeriesPageBody params={params} />
      </Suspense>
    </>
  );
}
