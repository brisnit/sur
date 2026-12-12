import { ArrowRight, Repeat, Sparkles } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ProductArt } from "@/components/product/ProductArt";
import { ShopBrowser } from "@/components/shop/ShopBrowser";
import { Reveal } from "@/components/ui/Reveal";
import { productBySlug } from "@/content/products";

export const metadata: Metadata = { title: "SUR SUPPLY", description: "Coffee, subscriptions, apparel and gear from Sur Coffee." };

export default function ShopPage() {
  const feature = productBySlug("crooked-tree-holiday-blend")!;
  const club = productBySlug("roasters-club")!;
  return (
    <>
      <section className="theme-sand relative overflow-hidden">
        <div className="container-x grid items-center gap-8 pb-10 pt-10 md:grid-cols-[1.1fr_1fr] md:pb-0 md:pt-14">
          <div className="md:pb-16">
            <p className="label text-accent-text">Sur Supply · Shipped to your door</p>
            <h1 className="display display-xl mt-3 leading-[0.8]">
              Take the
              <br />
              ritual home.
            </h1>
            <p className="lede mt-5 max-w-md">Roasted in Southern California. Shipped fresh. Built for the mornings you&apos;d rather be outside.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="#catalog" className="btn btn-ink">
                Shop all
              </Link>
              <Link href="/shop/finder" className="btn btn-ghost">
                <Sparkles className="h-4 w-4" /> Find your ritual
              </Link>
            </div>
          </div>
          <Link href={`/shop/${feature.slug}`} className="group relative block aspect-square md:aspect-[5/6]" aria-label={`${feature.title}, ${feature.tagline}`}>
            <div className="absolute inset-x-[6%] bottom-0 top-[8%] rounded-t-full" style={{ background: feature.art.bag, opacity: 0.18 }} aria-hidden />
            <ProductArt product={feature} className="absolute inset-0 h-full w-full p-[10%] transition-transform duration-700 ease-[var(--ease-out)] group-hover:-translate-y-3" />
            <span className="absolute bottom-6 left-0 bg-paper px-3 py-2 text-ink">
              <span className="label block text-accent-text">{feature.badge}</span>
              <span className="font-semibold">{feature.title}</span> · ${feature.price}
            </span>
          </Link>
        </div>
      </section>

      <Suspense fallback={<div className="container-x h-[60vh] py-12" aria-busy="true" />}>
        <ShopBrowser />
      </Suspense>

      <section className="container-x grid gap-4 pb-16 md:grid-cols-2">
        <Reveal>
          <Link href="/shop/finder" className="group theme-ink relative flex min-h-[320px] flex-col justify-between overflow-hidden rounded-sm p-8">
            <Sparkles className="h-8 w-8 text-sunrise" aria-hidden />
            <div>
              <p className="label text-sunrise">Coffee finder</p>
              <h2 className="display display-m mt-2">Find your ritual</h2>
              <p className="mt-2 max-w-sm text-paper/75">Six quick questions. We show you exactly why each coffee matches.</p>
              <span className="label mt-6 inline-flex items-center gap-1.5 group-hover:underline">
                Start <ArrowRight className="h-4 w-4" />
              </span>
            </div>
          </Link>
        </Reveal>
        <Reveal delay={0.06}>
          <Link href="/shop/subscribe" className="group relative flex min-h-[320px] flex-col justify-between overflow-hidden rounded-sm bg-pacific p-8 text-paper">
            <Repeat className="h-8 w-8 text-seafoam" aria-hidden />
            <ProductArt product={club} className="absolute -right-10 bottom-0 h-[85%] w-auto opacity-90 transition-transform duration-700 group-hover:-translate-y-2" />
            <div className="relative">
              <p className="label text-seafoam">Subscriptions</p>
              <h2 className="display display-m mt-2">Never run out</h2>
              <p className="mt-2 max-w-[16rem] text-paper/80">Pick a coffee, a grind and a rhythm. Skip, swap or pause anytime.</p>
              <span className="label mt-6 inline-flex items-center gap-1.5 group-hover:underline">
                Build a subscription <ArrowRight className="h-4 w-4" />
              </span>
            </div>
          </Link>
        </Reveal>
      </section>
    </>
  );
}
