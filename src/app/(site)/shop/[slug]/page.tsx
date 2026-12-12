import { ArrowLeft, Star } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AthleteChip, FilmCard, ProductCard } from "@/components/cards";
import { ProductArt } from "@/components/product/ProductArt";
import { ProductBuy } from "@/components/shop/ProductBuy";
import { SaveButton, ShareButton } from "@/components/ui/Actions";
import { DetailSkeleton } from "@/components/ui/PageSkeleton";
import { athletes } from "@/content/athletes";
import { productBySlug, products } from "@/content/products";
import { videoBySlug } from "@/content/watch";
import { grindFor } from "@/lib/finder";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/shop/[slug]">): Promise<Metadata> {
  const p = productBySlug((await params).slug);
  return p ? { title: p.title, description: p.tagline } : {};
}

const ROASTS = ["Light", "Medium", "Medium Dark", "Dark"] as const;

async function ProductBody({ params }: { params: PageProps<"/shop/[slug]">["params"] }) {
  const p = productBySlug((await params).slug);
  if (!p) notFound();
  const films = p.films.map(videoBySlug).filter((v) => v !== undefined);
  const related = p.related.map(productBySlug).filter((x) => x !== undefined);
  const crew = athletes.filter((a) => a.recommendedProducts.includes(p.slug));
  const avg = p.reviews.length ? p.reviews.reduce((s, r) => s + r.rating, 0) / p.reviews.length : 0;
  const isCoffee = p.categories.includes("Coffee") && p.kind === "bag";

  return (
    <>
      <div className="container-x pt-6">
        <Link href="/shop" className="label inline-flex items-center gap-1.5 text-muted hover:text-[var(--fg)]">
          <ArrowLeft className="h-4 w-4" /> Sur Supply
        </Link>
      </div>
      <section className="container-x grid gap-8 pb-14 pt-4 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
        <div className="lg:sticky lg:top-[calc(var(--nav-h)+1rem)] lg:self-start">
          <div className="relative aspect-square overflow-hidden rounded-sm" style={{ background: `radial-gradient(120% 90% at 50% 100%, color-mix(in oklab, ${p.art.bag} 35%, var(--color-paper)) 0%, var(--color-paper) 70%)` }}>
            <ProductArt product={p} className="absolute inset-0 h-full w-full p-[9%]" />
            {p.badge && <span className="label absolute left-4 top-4 bg-ink px-2.5 py-1.5 text-paper">{p.badge}</span>}
          </div>
          {p.notes && (
            <ul className="mt-3 grid grid-cols-3 gap-2">
              {p.notes.map((n, i) => (
                <li key={n} className="rounded-sm px-3 py-4 text-center" style={{ background: `color-mix(in oklab, ${p.art.bag} ${18 + i * 10}%, var(--color-paper))` }}>
                  <span className="label block text-[10px] opacity-70">Note {i + 1}</span>
                  <span className="display mt-1 block text-2xl leading-none">{n}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className={`label rounded-full px-2.5 py-1 ${p.provenance === "verified" ? "bg-kelp text-paper" : "border border-line-strong text-muted"}`}>
              {p.provenance === "verified" ? "Listed on surcoffee.com" : "Concept product"}
            </span>
            {p.categories.slice(0, 2).map((c) => (
              <Link key={c} href={`/shop?c=${encodeURIComponent(c)}`} className="label text-muted hover:underline">
                {c}
              </Link>
            ))}
          </div>
          <h1 className="display display-l mt-3 leading-[0.86]">{p.title}</h1>
          <p className="serif mt-3 text-2xl italic">{p.tagline}</p>
          <div className="mt-4 flex items-center gap-4">
            <p className="numeral text-4xl">${p.price}</p>
            {avg > 0 && (
              <a href="#reviews" className="flex items-center gap-1 text-sm hover:underline">
                <Star className="h-4 w-4 fill-current text-sunrise" aria-hidden /> {avg.toFixed(1)} · {p.reviews.length} review{p.reviews.length === 1 ? "" : "s"}
              </a>
            )}
            <div className="ml-auto flex gap-1">
              <SaveButton itemKey={`product:${p.slug}`} label={p.title} />
              <ShareButton title={p.title} path={`/shop/${p.slug}`} />
            </div>
          </div>
          <ProductBuy product={p} />

          <div className="mt-10 space-y-8 border-t border-line-strong pt-8">
            <p className="text-lg leading-relaxed">{p.description}</p>
            {(p.roast || p.origin) && (
              <dl className="grid grid-cols-2 gap-x-6 gap-y-5">
                {p.roast && (
                  <div className="col-span-2">
                    <dt className="label mb-2 text-muted">Roast</dt>
                    <dd>
                      <div className="grid grid-cols-4 gap-1" role="img" aria-label={`${p.roast} roast`}>
                        {ROASTS.map((r) => (
                          <span key={r} className={`h-2 rounded-full ${ROASTS.indexOf(r) <= ROASTS.indexOf(p.roast!) ? "bg-ink" : "bg-ink/10"}`} />
                        ))}
                      </div>
                      <div className="label mt-1.5 flex justify-between text-[10px] text-muted">
                        <span>Light</span>
                        <span>Dark</span>
                      </div>
                    </dd>
                  </div>
                )}
                {p.origin && (
                  <div>
                    <dt className="label text-muted">Origin</dt>
                    <dd className="mt-1 font-medium">{p.origin}</dd>
                  </div>
                )}
                {p.process && (
                  <div>
                    <dt className="label text-muted">Process</dt>
                    <dd className="mt-1 font-medium">{p.process}</dd>
                  </div>
                )}
                {p.caffeine && (
                  <div>
                    <dt className="label text-muted">Caffeine</dt>
                    <dd className="mt-1 font-medium">{p.caffeine === "Full" ? "Fully caffeinated" : p.caffeine === "Half" ? "Half-caf" : "Swiss Water decaf"}</dd>
                  </div>
                )}
                {p.strength && (
                  <div>
                    <dt className="label text-muted">Body</dt>
                    <dd className="mt-1 font-medium">{["Delicate", "Light", "Balanced", "Bold", "Full"][p.strength - 1]}</dd>
                  </div>
                )}
              </dl>
            )}
            {isCoffee && p.finder && (
              <div className="rounded-sm bg-paper p-5">
                <p className="label">How we brew it</p>
                <ul className="mt-3 space-y-2 text-sm">
                  {p.finder.methods.slice(0, 3).map((m) => (
                    <li key={m} className="flex justify-between border-b rule pb-2 last:border-0">
                      <span className="capitalize">{m === "frenchpress" ? "French press" : m === "pourover" ? "Pour over" : m === "coldbrew" ? "Cold brew" : m}</span>
                      <span className="text-muted">Grind: {grindFor(m as never)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {crew.length > 0 && (
              <div>
                <p className="label mb-3">In the crew&apos;s bag</p>
                <div className="flex flex-wrap gap-4">
                  {crew.map((a) => (
                    <AthleteChip key={a.slug} slug={a.slug} />
                  ))}
                </div>
                <p className="mt-2 text-xs text-muted">Fictional demonstration athletes — not endorsements.</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {films.length > 0 && (
        <section className="theme-ink py-14">
          <div className="container-x">
            <h2 className="label-lg mb-6">See it in the wild</h2>
            <div className="grid gap-4 md:grid-cols-2">
              {films.map((f) => (
                <FilmCard key={f.slug} video={f} size="l" />
              ))}
            </div>
          </div>
        </section>
      )}

      <section id="reviews" className="container-x scroll-mt-24 py-14">
        <h2 className="label-lg mb-6">Reviews</h2>
        {p.reviews.length ? (
          <ul className="grid gap-6 md:grid-cols-3">
            {p.reviews.map((r) => (
              <li key={r.name} className="border-t border-line-strong pt-4">
                <p className="flex gap-0.5" role="img" aria-label={`${r.rating} out of 5`}>
                  {Array.from({ length: 5 }, (_, i) => (
                    <Star key={i} className={`h-4 w-4 ${i < r.rating ? "fill-current text-sunrise" : "text-line-strong"}`} aria-hidden />
                  ))}
                </p>
                <p className="serif mt-3 text-xl leading-snug">“{r.body}”</p>
                <p className="label mt-3 text-muted">{r.name}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted">No reviews yet.</p>
        )}
        <p className="mt-6 text-xs text-muted">Sample reviews written for this demonstration. Production reviews would come from a verified-purchase review provider.</p>
      </section>

      {related.length > 0 && (
        <section className="theme-sand py-14">
          <div className="container-x">
            <h2 className="label-lg mb-6">Pairs well with</h2>
            <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {related.map((r) => (
                <li key={r.slug}>
                  <ProductCard product={r} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}

export default function ProductPage({ params }: PageProps<"/shop/[slug]">) {
  return (
    <Suspense fallback={<DetailSkeleton tone="light" />}>
      <ProductBody params={params} />
    </Suspense>
  );
}
