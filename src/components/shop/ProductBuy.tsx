"use client";

import { ExternalLink, Repeat, ShoppingBag, Truck } from "lucide-react";
import { useState } from "react";
import { Stepper } from "@/components/order/DrinkCustomizer";
import { locations } from "@/content/places";
import { money } from "@/lib/pricing";
import { actions } from "@/lib/store";
import type { Product } from "@/lib/types";

/** Demonstration subscription discount — proposed, pending approval. */
export const SUBSCRIPTION_DISCOUNT = 0.1;
export const FREQUENCIES = [2, 3, 4, 6] as const;

export function ProductBuy({ product }: { product: Product }) {
  const sizeOptions = product.sizes ?? product.apparelSizes?.map((l) => ({ label: l, price: product.price })) ?? [{ label: "One", price: product.price }];
  const firstInStock = sizeOptions.find((o) => (product.inventory[o.label] ?? 0) > 0) ?? sizeOptions[0];
  const [size, setSize] = useState(firstInStock.label);
  const [grind, setGrind] = useState(product.grinds?.[0] ?? "");
  const [qty, setQty] = useState(1);
  const [mode, setMode] = useState<"once" | "sub">("once");
  const [freq, setFreq] = useState<number>(3);

  const price = sizeOptions.find((o) => o.label === size)?.price ?? product.price;
  const stock = product.inventory[size] ?? 0;
  const soldOut = stock <= 0;
  const sub = mode === "sub" && product.subscribable;
  const each = sub ? price * (1 - SUBSCRIPTION_DISCOUNT) : price;
  const variant = [size, grind].filter(Boolean).join(" · ");

  if (product.kind === "card") {
    return (
      <div className="mt-6 rounded-sm border border-line-strong p-5">
        <p>Sur café gift cards are issued and redeemed through Square, so they aren&apos;t sold in the SUR SUPPLY cart.</p>
        <a href={locations[0].orderUrl} target="_blank" rel="noopener noreferrer" className="btn btn-ink mt-4">
          Buy on Sur&apos;s Square site <ExternalLink className="h-4 w-4" />
        </a>
        <p className="mt-2 text-xs text-muted">Opens surcoffee.square.site in a new tab.</p>
      </div>
    );
  }

  return (
    <div className="mt-6 space-y-6">
      <fieldset>
        <legend className="label mb-2">{product.apparelSizes ? "Size" : product.sizes && product.sizes.length > 1 ? "Bag size" : "Option"}</legend>
        <div className="flex flex-wrap gap-2" role="radiogroup">
          {sizeOptions.map((o) => {
            const out = (product.inventory[o.label] ?? 0) <= 0;
            return (
              <button key={o.label} type="button" role="radio" aria-checked={size === o.label} disabled={out} onClick={() => setSize(o.label)} className={`chip min-w-[3.5rem] justify-center aria-checked:border-ink aria-checked:bg-ink aria-checked:text-paper disabled:line-through disabled:opacity-40`}>
                {o.label}
                {product.sizes && product.sizes.length > 1 && <span className={size === o.label ? "opacity-80" : "text-muted"}>{money(o.price)}</span>}
              </button>
            );
          })}
        </div>
      </fieldset>

      {product.grinds && (
        <label className="block">
          <span className="label mb-2 block">Grind</span>
          <select className="field" value={grind} onChange={(e) => setGrind(e.target.value)}>
            {product.grinds.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </select>
        </label>
      )}

      {product.subscribable && (
        <fieldset>
          <legend className="label mb-2">Purchase</legend>
          <div className="grid gap-2" role="radiogroup">
            <button type="button" role="radio" aria-checked={mode === "once"} onClick={() => setMode("once")} className={`flex items-center justify-between rounded-sm border p-4 text-left ${mode === "once" ? "border-ink bg-ink/5" : "border-line-strong"}`}>
              <span className="font-semibold">One-time purchase</span>
              <span className="tabular-nums">{money(price)}</span>
            </button>
            <div className={`rounded-sm border ${mode === "sub" ? "border-ink bg-ink/5" : "border-line-strong"}`}>
              <button type="button" role="radio" aria-checked={mode === "sub"} onClick={() => setMode("sub")} className="flex w-full items-center justify-between p-4 text-left">
                <span>
                  <span className="flex items-center gap-2 font-semibold">
                    <Repeat className="h-4 w-4" aria-hidden /> Subscribe &amp; save {SUBSCRIPTION_DISCOUNT * 100}%
                  </span>
                  <span className="block text-xs text-muted">Demo discount · skip, swap or cancel anytime</span>
                </span>
                <span className="tabular-nums">
                  <span className="mr-1.5 text-sm text-muted line-through">{money(price)}</span>
                  {money(price * (1 - SUBSCRIPTION_DISCOUNT))}
                </span>
              </button>
              {mode === "sub" && (
                <div className="flex flex-wrap items-center gap-2 border-t rule px-4 py-3">
                  <span className="label text-muted">Every</span>
                  {FREQUENCIES.map((f) => (
                    <button key={f} type="button" className="chip" aria-pressed={freq === f} onClick={() => setFreq(f)}>
                      {f} weeks
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </fieldset>
      )}

      <div className="flex items-center gap-3">
        <Stepper value={qty} min={1} max={Math.max(1, Math.min(10, stock))} onChange={setQty} label="quantity" />
        <button
          type="button"
          className="btn btn-primary flex-1 justify-between"
          disabled={soldOut}
          onClick={() => actions.addProduct(product.slug, variant, qty, sub ? { frequencyWeeks: freq, discount: SUBSCRIPTION_DISCOUNT } : undefined)}
        >
          <span className="flex items-center gap-2">
            <ShoppingBag className="h-4 w-4" aria-hidden /> {soldOut ? "Sold out" : sub ? "Subscribe" : "Add to bag"}
          </span>
          <span className="numeral text-lg">{money(each * qty)}</span>
        </button>
      </div>
      <div className="space-y-1 text-sm">
        {!soldOut && stock <= 5 && <p className="font-medium text-rust">Only {stock} left in {size}.</p>}
        <p className="flex items-center gap-2 text-muted">
          <Truck className="h-4 w-4" aria-hidden /> Free shipping over $60. Ships separately from café orders.
        </p>
        {product.provenance === "concept" && <p className="text-muted">Concept merchandise for this demo — it can be added to a sandbox bag but is not a real Sur product.</p>}
      </div>
    </div>
  );
}
