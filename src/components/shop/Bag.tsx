"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Check, Lock, Repeat, Tag, Trash2, Truck } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Stepper } from "@/components/order/DrinkCustomizer";
import { ProductArt } from "@/components/product/ProductArt";
import { DemoNote } from "@/components/ui/SectionHead";
import { productBySlug } from "@/content/products";
import { PROMO_CODES, SHOP_FREE_SHIPPING, money, shopTotals } from "@/lib/pricing";
import { actions, useDemo, useHydrated } from "@/lib/store";
import type { ShopOrder } from "@/lib/types";

const schema = z.object({
  email: z.email("Enter an email for your receipt"),
  name: z.string().trim().min(2, "Add the recipient's name").max(60),
  street: z.string().trim().min(5, "Add a street address").max(100),
  unit: z.string().trim().max(30),
  city: z.string().trim().min(2, "Add a city").max(60),
  state: z.string().trim().regex(/^[A-Za-z]{2}$/, "Use the 2-letter state code"),
  zip: z.string().trim().regex(/^\d{5}(-\d{4})?$/, "Use a 5-digit ZIP"),
});
type Form = z.infer<typeof schema>;

export function Bag() {
  const s = useDemo();
  const hydrated = useHydrated();
  const [promoInput, setPromoInput] = useState("");
  const [promo, setPromo] = useState<string | undefined>();
  const [promoMsg, setPromoMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [placed, setPlaced] = useState<ShopOrder | null>(null);
  const cart = hydrated ? s.shopCart : [];
  const t = shopTotals(cart, promo);
  const { register, handleSubmit, formState } = useForm<Form>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", name: "", street: "", unit: "", city: "", state: "CA", zip: "" },
  });
  const e = formState.errors;

  const applyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    const p = PROMO_CODES[code];
    if (!p || p.scope === "cafe") {
      setPromo(undefined);
      setPromoMsg({ ok: false, text: p ? "That code only works on café orders." : "We don't recognize that code. Try DAWN10 (demo code)." });
      return;
    }
    setPromo(code);
    setPromoMsg({ ok: true, text: `${code} applied — ${p.label}` });
  };

  const onSubmit = handleSubmit(() => {
    const o = actions.placeShopOrder(promo);
    if (o) {
      setPlaced(o);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  });

  if (placed) return <Confirmation order={placed} />;

  if (hydrated && !cart.length)
    return (
      <div className="container-x grid min-h-[60vh] place-items-center py-20 text-center">
        <div>
          <p className="label text-accent-text">Your bag</p>
          <h1 className="display display-l mt-2">Nothing in here yet.</h1>
          <p className="mx-auto mt-3 max-w-sm text-muted">Coffee, gear and apparel ship to your door. Café drinks live in your order, not your bag.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/shop" className="btn btn-primary">
              Shop Sur Supply
            </Link>
            <Link href="/shop/finder" className="btn btn-ghost">
              Find your ritual
            </Link>
          </div>
        </div>
      </div>
    );

  const freeShipPct = Math.min(100, (t.subtotal / SHOP_FREE_SHIPPING) * 100);

  return (
    <form onSubmit={onSubmit} noValidate className="container-x pb-16 pt-8">
      <h1 className="display display-l">Your bag</h1>
      <DemoNote className="mt-3 max-w-2xl">Sandbox checkout for shipped goods. Nothing is charged or shipped. Production checkout hands off to Shopify. Café orders are separate.</DemoNote>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_400px]">
        <div className="space-y-10">
          <section aria-labelledby="items">
            <h2 id="items" className="sr-only">
              Items
            </h2>
            <div className="rounded-sm bg-paper p-4">
              <p className="flex items-center gap-2 text-sm">
                <Truck className="h-4 w-4" aria-hidden />
                {t.toFreeShipping > 0 ? (
                  <>
                    <strong>{money(t.toFreeShipping)}</strong> away from free shipping
                  </>
                ) : (
                  <strong>You&apos;ve unlocked free shipping.</strong>
                )}
              </p>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink/10" role="progressbar" aria-valuenow={Math.round(freeShipPct)} aria-valuemin={0} aria-valuemax={100} aria-label="Progress to free shipping">
                <motion.div className="h-full rounded-full bg-kelp" initial={false} animate={{ width: `${freeShipPct}%` }} />
              </div>
            </div>
            <ul className="mt-4 divide-y divide-line">
              {cart.map((l) => {
                const p = productBySlug(l.productSlug);
                if (!p) return null;
                const each = l.unitPrice * (1 - (l.subscription?.discount ?? 0));
                return (
                  <li key={l.lineId} className="flex gap-4 py-5">
                    <Link href={`/shop/${p.slug}`} className="relative block h-32 w-28 shrink-0 rounded-sm" style={{ background: `color-mix(in oklab, ${p.art.bag} 16%, var(--color-paper))` }}>
                      <ProductArt product={p} className="absolute inset-0 h-full w-full p-2" />
                    </Link>
                    <div className="min-w-0 flex-1">
                      <div className="flex justify-between gap-3">
                        <Link href={`/shop/${p.slug}`} className="font-semibold hover:underline">
                          {p.title}
                        </Link>
                        <p className="numeral text-xl">{money(each * l.quantity)}</p>
                      </div>
                      <p className="text-sm text-muted">{l.variant}</p>
                      {l.subscription && (
                        <p className="label mt-1 inline-flex items-center gap-1.5 rounded-full bg-pacific/10 px-2 py-1 text-pacific">
                          <Repeat className="h-3.5 w-3.5" aria-hidden /> Every {l.subscription.frequencyWeeks} weeks · save {l.subscription.discount * 100}%
                        </p>
                      )}
                      {p.provenance === "concept" && <p className="mt-1 text-xs text-muted">Concept product</p>}
                      <div className="mt-3 flex items-center gap-2">
                        <Stepper value={l.quantity} min={1} max={10} onChange={(n) => actions.updateProductQty(l.lineId, n)} label={p.title} />
                        <button type="button" className="grid h-10 w-10 place-items-center rounded-full hover:bg-ink/5" onClick={() => actions.updateProductQty(l.lineId, 0)} aria-label={`Remove ${p.title}`}>
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>

          <section aria-labelledby="ship">
            <h2 id="ship" className="display mb-4 border-b border-line-strong pb-2 text-3xl">
              Shipping
            </h2>
            <div className="grid gap-4 sm:grid-cols-6">
              <F id="email" label="Email" error={e.email?.message} className="sm:col-span-6">
                <input id="email" type="email" autoComplete="email" className="field" {...register("email")} aria-invalid={Boolean(e.email)} />
              </F>
              <F id="sname" label="Full name" error={e.name?.message} className="sm:col-span-6">
                <input id="sname" autoComplete="name" className="field" {...register("name")} aria-invalid={Boolean(e.name)} />
              </F>
              <F id="sstreet" label="Street address" error={e.street?.message} className="sm:col-span-4">
                <input id="sstreet" autoComplete="address-line1" className="field" {...register("street")} aria-invalid={Boolean(e.street)} />
              </F>
              <F id="sunit" label="Apt / unit" className="sm:col-span-2">
                <input id="sunit" autoComplete="address-line2" className="field" {...register("unit")} />
              </F>
              <F id="scity" label="City" error={e.city?.message} className="sm:col-span-3">
                <input id="scity" autoComplete="address-level2" className="field" {...register("city")} aria-invalid={Boolean(e.city)} />
              </F>
              <F id="sstate" label="State" error={e.state?.message} className="sm:col-span-1">
                <input id="sstate" autoComplete="address-level1" maxLength={2} className="field uppercase" {...register("state")} aria-invalid={Boolean(e.state)} />
              </F>
              <F id="szip" label="ZIP" error={e.zip?.message} className="sm:col-span-2">
                <input id="szip" autoComplete="postal-code" inputMode="numeric" className="field" {...register("zip")} aria-invalid={Boolean(e.zip)} />
              </F>
            </div>
            <p className="mt-3 text-xs text-muted">Your address is only used for this sandbox order and isn&apos;t stored.</p>
          </section>
        </div>

        <aside className="lg:sticky lg:top-[calc(var(--nav-h)+1.5rem)] lg:self-start" aria-label="Order summary">
          <div className="rounded-sm border border-line-strong bg-paper p-5">
            <h2 className="label-lg">Summary</h2>
            <div className="mt-4 flex gap-2">
              <label htmlFor="bag-promo" className="sr-only">
                Promo code
              </label>
              <div className="relative flex-1">
                <Tag className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
                <input id="bag-promo" className="field pl-9 uppercase" placeholder="Promo code" value={promoInput} onChange={(ev) => setPromoInput(ev.target.value)} onKeyDown={(ev) => ev.key === "Enter" && (ev.preventDefault(), applyPromo())} />
              </div>
              <button type="button" className="btn btn-ghost" onClick={applyPromo}>
                Apply
              </button>
            </div>
            {promoMsg && (
              <p className={`mt-2 text-sm ${promoMsg.ok ? "text-kelp" : "text-rust"}`} role="status">
                {promoMsg.text}
              </p>
            )}
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt>Subtotal</dt>
                <dd className="tabular-nums">{money(t.subtotal)}</dd>
              </div>
              {t.discount > 0 && (
                <div className="flex justify-between text-kelp">
                  <dt>Discount</dt>
                  <dd className="tabular-nums">−{money(t.discount)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt>Shipping</dt>
                <dd className="tabular-nums">{t.shipping === 0 ? "Free" : money(t.shipping)}</dd>
              </div>
              <div className="flex justify-between">
                <dt>Tax (est.)</dt>
                <dd className="tabular-nums">{money(t.tax)}</dd>
              </div>
            </dl>
            <div className="mt-4 flex items-baseline justify-between border-t border-line-strong pt-4">
              <span className="label-lg">Total</span>
              <span className="numeral text-4xl">{money(t.total)}</span>
            </div>
            <button type="submit" className="btn btn-primary mt-5 w-full justify-between" disabled={!cart.length}>
              <span>Place sandbox order</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            {Object.keys(e).length > 0 && (
              <p className="mt-3 text-sm text-rust" role="alert">
                Check the shipping details.
              </p>
            )}
            <p className="mt-3 flex items-start gap-2 text-xs text-muted">
              <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden /> Integration point: Shopify Storefront API cart → hosted Shopify checkout. No payment details are collected here.
            </p>
          </div>
        </aside>
      </div>
    </form>
  );
}

function Confirmation({ order }: { order: ShopOrder }) {
  const subs = order.lines.filter((l) => l.subscription).length;
  return (
    <div className="container-x py-16">
      <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 260, damping: 18 }} className="grid h-16 w-16 place-items-center rounded-full bg-kelp text-paper">
        <Check className="h-8 w-8" aria-hidden />
      </motion.div>
      <p className="label mt-6 text-accent-text">Sandbox order {order.number}</p>
      <h1 className="display display-xl mt-2 leading-[0.82]">Packed with care.</h1>
      <p className="lede mt-4 max-w-xl">
        This was a sandbox order, so nothing was charged and nothing will ship. In production you&apos;d get a confirmation email from Shopify with tracking.
        {subs > 0 && ` ${subs} subscription${subs > 1 ? "s were" : " was"} started — manage ${subs > 1 ? "them" : "it"} anytime.`}
      </p>
      <ul className="mt-8 max-w-xl divide-y divide-line border-y border-line">
        {order.lines.map((l) => (
          <li key={l.lineId} className="flex justify-between py-3">
            <span>
              {l.quantity} × {productBySlug(l.productSlug)?.title} <span className="text-muted">· {l.variant}</span>
            </span>
            <span className="tabular-nums">{money(l.unitPrice * (1 - (l.subscription?.discount ?? 0)) * l.quantity)}</span>
          </li>
        ))}
        <li className="flex justify-between py-3 font-semibold">
          <span>Total (sandbox)</span>
          <span className="tabular-nums">{money(order.total)}</span>
        </li>
      </ul>
      <div className="mt-8 flex flex-wrap gap-3">
        {subs > 0 && (
          <Link href="/shop/subscribe" className="btn btn-ink">
            Manage subscriptions
          </Link>
        )}
        <Link href="/profile?tab=orders" className="btn btn-ghost">
          Order history
        </Link>
        <Link href="/shop" className="btn btn-ghost">
          Keep shopping
        </Link>
      </div>
    </div>
  );
}

function F({ id, label, error, children, className = "" }: { id: string; label: string; error?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="label mb-1.5 block">
        {label}
      </label>
      {children}
      {error && <p className="mt-1 text-sm text-rust">{error}</p>}
    </div>
  );
}
