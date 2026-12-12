"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { ProductCard } from "@/components/cards";
import { products } from "@/content/products";
import type { ProductCategory } from "@/lib/types";

const ORDER: ProductCategory[] = ["Coffee", "Single Origin", "Blends", "Instant Coffee", "Coffee Bundles", "Subscriptions", "Limited Drops", "Collaborations", "Apparel", "Hats", "Drinkware", "Brewing Equipment", "Accessories", "Gift Cards"];
const SORTS = { featured: "Featured", "price-asc": "Price: low to high", "price-desc": "Price: high to low", name: "Name" } as const;
type Sort = keyof typeof SORTS;

export function ShopBrowser() {
  const params = useSearchParams();
  const router = useRouter();
  const active = (params.get("c") as ProductCategory | null) ?? null;
  const sort = (params.get("sort") as Sort | null) ?? "featured";
  const cats = useMemo(() => ORDER.filter((c) => products.some((p) => p.categories.includes(c))), []);

  const list = useMemo(() => {
    const l = products.filter((p) => !active || p.categories.includes(active));
    if (sort === "price-asc") return [...l].sort((a, b) => a.price - b.price);
    if (sort === "price-desc") return [...l].sort((a, b) => b.price - a.price);
    if (sort === "name") return [...l].sort((a, b) => a.title.localeCompare(b.title));
    return l;
  }, [active, sort]);

  const href = (c: string | null, s: Sort = sort) => {
    const q = new URLSearchParams();
    if (c) q.set("c", c);
    if (s !== "featured") q.set("sort", s);
    const str = q.toString();
    return `/shop${str ? `?${str}` : ""}`;
  };

  return (
    <section id="catalog" className="container-x scroll-mt-24 py-12" aria-labelledby="catalog-h">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line-strong pb-4">
        <h2 id="catalog-h" className="display display-m">
          {active ?? "Everything"}
          <span className="numeral ml-3 align-top text-2xl text-muted">{list.length}</span>
        </h2>
        <label className="flex items-center gap-2">
          <span className="label text-muted">Sort</span>
          <select className="field !w-auto !py-2" value={sort} onChange={(e) => router.replace(href(active, e.target.value as Sort), { scroll: false })}>
            {Object.entries(SORTS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
      </div>
      <nav aria-label="Shop categories" className="scrollbar-none -mx-[var(--gutter)] mt-4 overflow-x-auto px-[var(--gutter)]">
        <ul className="flex gap-2 pb-1">
          <li>
            <Link href={href(null)} scroll={false} className="chip whitespace-nowrap" aria-current={!active ? "page" : undefined} data-active={!active}>
              All
            </Link>
          </li>
          {cats.map((c) => (
            <li key={c}>
              <Link href={href(c)} scroll={false} className="chip whitespace-nowrap" aria-current={active === c ? "page" : undefined} data-active={active === c}>
                {c}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      {list.length ? (
        <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
          {list.map((p) => (
            <li key={p.slug}>
              <ProductCard product={p} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-10 text-muted">
          Nothing in this category right now. <Link href="/shop" className="underline">See everything</Link>.
        </p>
      )}
      <p className="mt-12 max-w-3xl border-t rule pt-4 text-xs text-muted">
        Products without a “Concept” mark were listed on surcoffee.com when this demo was built; their 12 oz prices match the live store. Other variants, inventory and bundle pricing are demonstration values until the Shopify Storefront API is connected. Items marked “Concept” are proposed merchandise, not real Sur products.
      </p>
    </section>
  );
}
