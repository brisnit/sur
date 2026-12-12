import { Suspense } from "react";
import { Immersive } from "@/components/shell/AppShell";
import { DetailSkeleton } from "@/components/ui/PageSkeleton";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AthleteChip, EventRow, FilmCard, ProductCard } from "@/components/cards";
import { Comments } from "@/components/community/Comments";
import { SaveButton, ShareButton, StokedButton } from "@/components/ui/Actions";
import { SectionHead } from "@/components/ui/SectionHead";
import { VideoPlayer } from "@/components/video/VideoPlayer";
import { ChapterList } from "@/components/watch/ChapterList";
import { eventBySlug } from "@/content/events";
import { productBySlug } from "@/content/products";
import { films, seriesBySlug, videoBySlug } from "@/content/watch";
import { fmtDate } from "@/lib/format";

export function generateStaticParams() {
  return films.map((f) => ({ slug: f.slug }));
}

export async function generateMetadata({ params }: PageProps<"/watch/[slug]">): Promise<Metadata> {
  const v = videoBySlug((await params).slug);
  return v ? { title: v.title, description: v.dek, openGraph: { images: [`/media/photos/${v.poster}.jpg`] } } : {};
}

async function FilmPageBody({ params }: { params: PageProps<"/watch/[slug]">["params"] }) {
  const { slug } = await params;
  const v = videoBySlug(slug);
  if (!v || v.kind !== "film") notFound();
  const series = v.series ? seriesBySlug(v.series) : undefined;
  const related = films.filter((f) => f.slug !== v.slug && (f.series === v.series || f.sport === v.sport || f.athletes.some((a) => v.athletes.includes(a)))).slice(0, 3);
  const products = v.products.map(productBySlug).filter((p) => p !== undefined);
  const events = v.events.map(eventBySlug).filter((e) => e !== undefined);

  return (
    <div className="theme-ink">
      <div className="pt-[calc(var(--nav-h)+var(--safe-t))]">
        <div className="mx-auto max-w-[1600px] lg:px-[var(--gutter)]">
          <VideoPlayer video={v} />
        </div>
      </div>
      <div className="container-x grid gap-12 py-10 lg:grid-cols-12 lg:py-14">
        <div className="lg:col-span-8">
          {series && (
            <Link href={`/watch/series/${series.slug}`} className="label hover:underline" style={{ color: series.accent === "#E9DFC9" || series.accent === "#F2EDE2" ? undefined : series.accent }}>
              {series.title}
              {v.episode ? ` · Episode ${v.episode}` : ""}
            </Link>
          )}
          <h1 className="display display-l mt-2">{v.title}</h1>
          <p className="serif mt-4 text-2xl italic text-muted">{v.dek}</p>
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <StokedButton postId={`video:${v.slug}`} base={120 + v.title.length * 7} tone="light" />
            <SaveButton itemKey={`video:${v.slug}`} label={v.title} />
            <ShareButton title={v.title} path={`/watch/${v.slug}`} />
            <span className="label ml-2 text-muted">
              {v.runtimeLabel} · {fmtDate(v.publishedAt, { month: "long", day: "numeric", year: "numeric" })}
            </span>
          </div>
          <p className="mt-8 max-w-2xl text-lg leading-relaxed text-fg/85">{v.description}</p>
          {v.chapters.length > 1 && <ChapterList chapters={v.chapters} />}
          {v.athletes.length > 0 && (
            <div className="mt-10 border-t rule pt-6">
              <h2 className="label-lg mb-4">In this film</h2>
              <div className="flex flex-wrap gap-6">
                {v.athletes.map((a) => (
                  <AthleteChip key={a} slug={a} />
                ))}
              </div>
            </div>
          )}
          {v.credits.length > 0 && (
            <dl className="mt-10 grid gap-2 border-t rule pt-6 text-sm sm:grid-cols-2">
              {v.credits.map((c) => (
                <div key={c.role + c.name}>
                  <dt className="label text-muted">{c.role}</dt>
                  <dd>{c.name}</dd>
                </div>
              ))}
            </dl>
          )}
          <div className="mt-12 border-t rule pt-8">
            <Comments threadKey={`video:${v.slug}`} />
          </div>
        </div>
        <aside className="space-y-12 lg:col-span-4">
          {products.length > 0 && (
            <div>
              <h2 className="label-lg mb-5">From the film</h2>
              <div className="theme-sand grid grid-cols-2 gap-4 p-4 text-ink">
                {products.slice(0, 2).map((p) => (
                  <ProductCard key={p.slug} product={p} />
                ))}
              </div>
            </div>
          )}
          {events.length > 0 && (
            <div>
              <h2 className="label-lg mb-2">Show up</h2>
              {events.map((e) => (
                <EventRow key={e.slug} event={e} compact />
              ))}
            </div>
          )}
        </aside>
      </div>
      {related.length > 0 && (
        <section className="container-x border-t rule py-14">
          <SectionHead kicker="Up next" title="Keep watching" size="s" href="/watch" linkLabel="Sur TV" />
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {related.map((f) => (
              <FilmCard key={f.slug} video={f} size="s" />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default function FilmPage({ params }: PageProps<"/watch/[slug]">) {
  return (
    <>
      <Immersive />
      <Suspense fallback={<DetailSkeleton />}>
        <FilmPageBody params={params} />
      </Suspense>
    </>
  );
}
