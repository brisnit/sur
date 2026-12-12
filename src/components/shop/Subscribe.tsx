"use client";

import { Pause, Play, Repeat, SkipForward, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Stepper } from "@/components/order/DrinkCustomizer";
import { ProductArt } from "@/components/product/ProductArt";
import { Sheet } from "@/components/ui/Sheet";
import { productBySlug, products } from "@/content/products";
import { fmtDate } from "@/lib/format";
import { money } from "@/lib/pricing";
import { actions, useDemo, useHydrated } from "@/lib/store";
import type { Subscription } from "@/lib/types";
import { FREQUENCIES, SUBSCRIPTION_DISCOUNT } from "./ProductBuy";

const subscribable = products.filter((p) => p.subscribable && p.kind !== "card");

export function SubscriptionBuilder() {
  const router = useRouter();
  const [slug, setSlug] = useState("roasters-club");
  const p = productBySlug(slug)!;
  const [size, setSize] = useState(p.sizes?.[0]?.label ?? "12 oz");
  const [grind, setGrind] = useState("Whole Bean");
  const [freq, setFreq] = useState<number>(3);
  const [qty, setQty] = useState(1);
  const price = p.sizes?.find((x) => x.label === size)?.price ?? p.price;
  const each = price * (1 - SUBSCRIPTION_DISCOUNT);

  const pick = (s: string) => {
    const np = productBySlug(s)!;
    setSlug(s);
    setSize(np.sizes?.[0]?.label ?? "12 oz");
    if (!np.grinds?.includes(grind)) setGrind(np.grinds?.[0] ?? "");
  };

  return (
    <section className="container-x grid gap-10 py-12 lg:grid-cols-[1fr_400px]" aria-labelledby="build">
      <div>
        <h2 id="build" className="display display-m">
          Build yours
        </h2>
        <Step n="01" title="Choose a coffee">
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4" role="radiogroup" aria-label="Coffee">
            {subscribable.map((x) => (
              <li key={x.slug}>
                <button type="button" role="radio" aria-checked={slug === x.slug} onClick={() => pick(x.slug)} className={`w-full rounded-sm border p-2 text-left transition-colors ${slug === x.slug ? "border-ink bg-paper ring-2 ring-ink" : "border-line hover:border-line-strong"}`}>
                  <span className="relative block aspect-square" style={{ background: `color-mix(in oklab, ${x.art.bag} 16%, var(--color-paper))` }}>
                    <ProductArt product={x} className="absolute inset-0 h-full w-full p-[10%]" />
                  </span>
                  <span className="mt-2 block text-sm font-semibold leading-tight">{x.title}</span>
                  <span className="block text-xs text-muted">{x.notes?.slice(0, 2).join(" · ")}</span>
                </button>
              </li>
            ))}
          </ul>
        </Step>
        <Step n="02" title="Size & grind">
          <div className="flex flex-wrap gap-2">
            {(p.sizes ?? []).map((s) => (
              <button key={s.label} type="button" className="chip" aria-pressed={size === s.label} onClick={() => setSize(s.label)}>
                {s.label} · {money(s.price * (1 - SUBSCRIPTION_DISCOUNT))}
              </button>
            ))}
          </div>
          {p.grinds && (
            <div className="mt-3 flex flex-wrap gap-2">
              {p.grinds.map((g) => (
                <button key={g} type="button" className="chip" aria-pressed={grind === g} onClick={() => setGrind(g)}>
                  {g}
                </button>
              ))}
            </div>
          )}
        </Step>
        <Step n="03" title="How often?">
          <div className="grid grid-cols-4 gap-2">
            {FREQUENCIES.map((f) => (
              <button key={f} type="button" aria-pressed={freq === f} onClick={() => setFreq(f)} className={`rounded-sm border py-4 text-center ${freq === f ? "border-ink bg-ink text-paper" : "border-line-strong hover:border-ink"}`}>
                <span className="numeral block text-3xl">{f}</span>
                <span className="label text-[10px] opacity-70">weeks</span>
              </button>
            ))}
          </div>
          <p className="mt-2 text-sm text-muted">Two people drinking two cups a day go through about one 12 oz bag every 2 weeks.</p>
        </Step>
      </div>

      <aside className="lg:sticky lg:top-[calc(var(--nav-h)+1.5rem)] lg:self-start">
        <div className="rounded-sm border border-line-strong bg-paper p-5">
          <div className="relative aspect-[4/3]" style={{ background: `color-mix(in oklab, ${p.art.bag} 18%, var(--color-paper))` }}>
            <ProductArt product={p} className="absolute inset-0 h-full w-full p-[8%]" />
          </div>
          <p className="display mt-4 text-3xl leading-none">{p.title}</p>
          <p className="mt-1 text-sm text-muted">
            {size}
            {grind && ` · ${grind}`} · every {freq} weeks
          </p>
          <div className="mt-4 flex items-center justify-between">
            <Stepper value={qty} min={1} max={6} onChange={setQty} label="bags per shipment" />
            <p className="text-right">
              <span className="numeral block text-3xl">{money(each * qty)}</span>
              <span className="text-xs text-muted">per shipment</span>
            </p>
          </div>
          <button
            type="button"
            className="btn btn-primary mt-5 w-full"
            onClick={() => {
              actions.addProduct(p.slug, [size, grind].filter(Boolean).join(" · "), qty, { frequencyWeeks: freq, discount: SUBSCRIPTION_DISCOUNT });
              router.push("/bag");
            }}
          >
            <Repeat className="h-4 w-4" /> Start subscription
          </button>
          <ul className="mt-4 space-y-1 text-xs text-muted">
            <li>Save {SUBSCRIPTION_DISCOUNT * 100}% on every bag (demo discount, pending approval)</li>
            <li>Skip, swap, pause or cancel anytime — no fees</li>
            <li>+250 Ritual Club points when you start (proposed)</li>
          </ul>
        </div>
      </aside>
    </section>
  );
}

function Step({ n, title, children }: { n: string; title: string; children: React.ReactNode }) {
  return (
    <fieldset className="mt-10">
      <legend className="mb-4 flex items-baseline gap-3">
        <span className="numeral text-xl text-muted">{n}</span>
        <span className="display text-3xl">{title}</span>
      </legend>
      {children}
    </fieldset>
  );
}

export function SubscriptionManager() {
  const s = useDemo();
  const hydrated = useHydrated();
  const [cancel, setCancel] = useState<Subscription | null>(null);
  if (!hydrated) return null;
  if (!s.subscriptions.length)
    return (
      <section className="container-x pb-6" aria-labelledby="mine">
        <h2 id="mine" className="label-lg">
          Your subscriptions
        </h2>
        <p className="mt-2 text-muted">None yet. Build one below.</p>
      </section>
    );
  return (
    <section className="container-x pb-6" aria-labelledby="mine">
      <h2 id="mine" className="label-lg mb-4">
        Your subscriptions
      </h2>
      <ul className="grid gap-4 md:grid-cols-2">
        {s.subscriptions.map((sub) => {
          const p = productBySlug(sub.productSlug);
          if (!p) return null;
          const paused = sub.status === "paused";
          return (
            <li key={sub.id} className={`flex gap-4 rounded-sm border p-4 ${paused ? "border-line bg-paper/50" : "border-line-strong bg-paper"}`}>
              <Link href={`/shop/${p.slug}`} className="relative block h-28 w-24 shrink-0" style={{ background: `color-mix(in oklab, ${p.art.bag} 16%, var(--color-paper))` }}>
                <ProductArt product={p} className="absolute inset-0 h-full w-full p-2" />
              </Link>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-semibold">{p.title}</p>
                  <span className={`label rounded-full px-2 py-0.5 text-[10px] ${paused ? "bg-ink/10" : "bg-kelp text-paper"}`}>{paused ? "Paused" : "Active"}</span>
                </div>
                <p className="text-sm text-muted">
                  {sub.quantity} × {sub.bagSize} · {sub.grind} · {money(sub.pricePerShipment)}
                </p>
                <p className="mt-1 text-sm">{paused ? "No upcoming shipment" : `Next ships ${fmtDate(sub.nextShipment + "T12:00:00Z", { weekday: "short", month: "short", day: "numeric" })}`}</p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <label className="sr-only" htmlFor={`f-${sub.id}`}>
                    Frequency
                  </label>
                  <select id={`f-${sub.id}`} className="field !w-auto !py-1.5 text-sm" value={sub.frequencyWeeks} onChange={(e) => actions.updateSubscription(sub.id, { frequencyWeeks: Number(e.target.value) })}>
                    {FREQUENCIES.map((f) => (
                      <option key={f} value={f}>
                        Every {f} weeks
                      </option>
                    ))}
                  </select>
                  {!paused && (
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => actions.skipShipment(sub.id)}>
                      <SkipForward className="h-4 w-4" /> Skip next
                    </button>
                  )}
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => actions.updateSubscription(sub.id, { status: paused ? "active" : "paused" })}>
                    {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />} {paused ? "Resume" : "Pause"}
                  </button>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => setCancel(sub)} aria-label={`Cancel ${p.title} subscription`}>
                    <X className="h-4 w-4" /> Cancel
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-xs text-muted">Production: managed through Sur&apos;s subscription provider (the /tools/recurring portal on surcoffee.com). Changes here affect demo data only.</p>
      <Sheet open={Boolean(cancel)} onClose={() => setCancel(null)} title="Cancel subscription?" variant="center">
        <p>You can pause instead and keep your spot in the Roaster&apos;s Club rotation.</p>
        <div className="mt-6 flex flex-wrap justify-end gap-2">
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => {
              if (cancel) actions.updateSubscription(cancel.id, { status: "paused" });
              setCancel(null);
            }}
          >
            Pause instead
          </button>
          <button
            type="button"
            className="btn btn-ink"
            onClick={() => {
              if (cancel) actions.cancelSubscription(cancel.id);
              setCancel(null);
            }}
          >
            Cancel subscription
          </button>
        </div>
      </Sheet>
    </section>
  );
}
