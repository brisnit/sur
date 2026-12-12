import { Suspense } from "react";
import { Immersive } from "@/components/shell/AppShell";
import { DetailSkeleton } from "@/components/ui/PageSkeleton";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AthleteChip, FilmCard, ProductCard, StoryCard } from "@/components/cards";
import { Photo, photoCredit } from "@/components/media/Photo";
import { SaveButton, ShareButton } from "@/components/ui/Actions";
import { MaskReveal } from "@/components/ui/Reveal";
import { locationBySlug } from "@/content/places";
import { productBySlug } from "@/content/products";
import { stories, storyBySlug } from "@/content/stories";
import { videoBySlug } from "@/content/watch";
import { fmtDate } from "@/lib/format";

export function generateStaticParams() {
  return stories.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/journal/[slug]">): Promise<Metadata> {
  const s = storyBySlug((await params).slug);
  return s ? { title: s.title, description: s.dek } : {};
}

async function StoryPageBody({ params }: { params: PageProps<"/journal/[slug]">["params"] }) {
  const s = storyBySlug((await params).slug);
  if (!s) notFound();
  const video = s.video ? videoBySlug(s.video) : undefined;
  const products = s.products.map(productBySlug).filter((p) => p !== undefined);
  const loc = s.location ? locationBySlug(s.location) : undefined;
  const more = stories.filter((x) => x.slug !== s.slug && (x.sport === s.sport || x.category === s.category)).slice(0, 3);

  return (
    <article>
      <header className="relative flex min-h-[92svh] items-end overflow-hidden bg-espresso text-paper">
        <Photo id={s.image} alt="" className="absolute inset-0" preload sizes="100vw" position={s.imagePosition} />
        <div className="scrim-full absolute inset-0" />
        <div className="container-x relative pb-[calc(var(--tab-h)+2.5rem)] pt-40 lg:pb-16">
          <p className="label text-sunrise">
            {s.category} · {s.readMinutes} min read
          </p>
          <h1 className="serif mt-4 max-w-5xl text-[clamp(2.4rem,6vw,5.5rem)] leading-[0.98]">{s.title}</h1>
          <p className="mt-5 max-w-2xl text-lg text-paper/85">{s.dek}</p>
          <p className="label mt-6 text-paper/70">
            By {s.author} · {fmtDate(s.publishedAt, { month: "long", day: "numeric", year: "numeric" })}
          </p>
        </div>
      </header>
      <p className="container-x label py-2 text-right text-[10px] text-muted">Photo: {photoCredit(s.image)}</p>

      <div className="container-x grid gap-12 py-12 lg:grid-cols-12">
        <aside className="order-2 space-y-8 lg:order-1 lg:col-span-3">
          <div className="flex gap-1 lg:sticky lg:top-24">
            <SaveButton itemKey={`story:${s.slug}`} label={s.title} />
            <ShareButton title={s.title} path={`/journal/${s.slug}`} />
          </div>
          {s.athletes.length > 0 && (
            <div>
              <p className="label mb-3 text-muted">In this story</p>
              <div className="space-y-3">
                {s.athletes.map((a) => (
                  <AthleteChip key={a} slug={a} />
                ))}
              </div>
            </div>
          )}
          {loc && (
            <div>
              <p className="label mb-2 text-muted">Café</p>
              <Link href={`/locations/${loc.slug}`} className="font-semibold hover:underline">
                {loc.name}
              </Link>
            </div>
          )}
        </aside>
        <div className="order-1 lg:order-2 lg:col-span-7">
          {s.body.map((b, i) => {
            if (b.type === "h") return <h2 key={i} className="display display-s mb-4 mt-12">{b.text}</h2>;
            if (b.type === "quote")
              return (
                <blockquote key={i} className="serif my-10 border-l-4 border-sunrise pl-6 text-[clamp(1.8rem,3.5vw,2.8rem)] italic leading-tight">
                  “{b.text}”
                </blockquote>
              );
            if (b.type === "image" && b.image)
              return (
                <figure key={i} className="my-10">
                  <MaskReveal className="aspect-[3/2]">
                    <Photo id={b.image} alt={b.caption ?? ""} className="h-full w-full" sizes="(min-width:1024px) 60vw, 100vw" />
                  </MaskReveal>
                  <figcaption className="label mt-2 text-muted">
                    {b.caption} · {photoCredit(b.image)}
                  </figcaption>
                </figure>
              );
            return (
              <p key={i} className={`mb-6 text-[1.15rem] leading-[1.7] ${i === 0 ? "first-letter:float-left first-letter:mr-3 first-letter:font-display first-letter:text-[5.2rem] first-letter:leading-[0.8]" : ""}`}>
                {b.text}
              </p>
            );
          })}
          {video && (
            <div className="mt-12 border-t border-line-strong pt-8">
              <p className="label mb-4">Watch the film</p>
              <FilmCard video={video} size="l" />
            </div>
          )}
        </div>
      </div>

      {products.length > 0 && (
        <section className="theme-sand py-14">
          <div className="container-x">
            <h2 className="label-lg mb-6">Mentioned in this story</h2>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {products.map((p) => (
                <ProductCard key={p.slug} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}
      {more.length > 0 && (
        <section className="container-x py-14">
          <h2 className="label-lg mb-6">Keep reading</h2>
          <div className="grid gap-8 md:grid-cols-3">
            {more.map((m) => (
              <StoryCard key={m.slug} story={m} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}

export default function StoryPage({ params }: PageProps<"/journal/[slug]">) {
  return (
    <>
      <Immersive />
      <Suspense fallback={<DetailSkeleton />}>
        <StoryPageBody params={params} />
      </Suspense>
    </>
  );
}
