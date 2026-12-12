"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Bike, CalendarClock, CreditCard, Gift, Lock, Pencil, Store, Tag, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { DemoNote } from "@/components/ui/SectionHead";
import { clubConfig, rewardsCatalog } from "@/content/club";
import { locationBySlug } from "@/content/places";
import { openStatus, pickupSlots } from "@/lib/hours";
import { PROMO_CODES, cafeTotals, money } from "@/lib/pricing";
import { balanceOf } from "@/lib/rewards";
import { actions, requireMember, useDemo, useHydrated } from "@/lib/store";
import { DrinkCustomizer, Stepper, type CustomizerTarget } from "./DrinkCustomizer";
import { MenuThumb } from "./MenuThumb";
import { menuItemById } from "@/content/menu";

const TIPS = [0, 0.1, 0.15, 0.2] as const;
const PAYMENTS = [
  { id: "apple", label: "Apple Pay" },
  { id: "google", label: "Google Pay" },
  { id: "card", label: "Card" },
] as const;

const schema = z
  .object({
    guest: z.boolean(),
    mode: z.enum(["pickup", "scheduled", "delivery"]),
    name: z.string().trim().max(40, "Keep it under 40 characters"),
    phone: z.string().trim().max(20),
    slot: z.string(),
    street: z.string().trim().max(100),
    unit: z.string().trim().max(30),
    dropoff: z.string().trim().max(120),
  })
  .superRefine((v, ctx) => {
    if (v.guest && v.name.length < 2) ctx.addIssue({ code: "custom", path: ["name"], message: "Add a name so the bar can call your order" });
    if (v.guest && v.phone && !/^[\d\s()+-]{7,20}$/.test(v.phone)) ctx.addIssue({ code: "custom", path: ["phone"], message: "That phone number doesn't look right" });
    if (v.mode === "scheduled" && !v.slot) ctx.addIssue({ code: "custom", path: ["slot"], message: "Pick a pickup time" });
    if (v.mode === "delivery" && v.street.length < 5) ctx.addIssue({ code: "custom", path: ["street"], message: "Add a street address" });
  });
type Form = z.infer<typeof schema>;

export function Checkout() {
  const s = useDemo();
  const hydrated = useHydrated();
  const router = useRouter();
  const [target, setTarget] = useState<CustomizerTarget | null>(null);
  const [tip, setTip] = useState<number>(0.15);
  const [promoInput, setPromoInput] = useState("");
  const [promo, setPromo] = useState<string | undefined>();
  const [promoError, setPromoError] = useState<string | null>(null);
  const [useReward, setUseReward] = useState(false);
  const [payment, setPayment] = useState<(typeof PAYMENTS)[number]["id"]>("apple");
  const [placing, setPlacing] = useState(false);

  const loc = locationBySlug(s.cafeLocation)!;
  const cart = hydrated ? s.cafeCart : [];
  const balance = balanceOf(s.ledger);
  const rewardCost = rewardsCatalog[0].cost;
  const canReward = s.signedIn && balance >= rewardCost && cart.length > 0;
  const rewardCredit = useReward && canReward ? Math.min(...cart.map((l) => l.unitPrice)) : 0;
  const delivery = s.fulfillment === "delivery";
  const totals = cafeTotals(cart, { tipRate: tip, promo, rewardCredit, delivery });
  const slots = useMemo(() => (hydrated ? pickupSlots(loc) : []), [hydrated, loc]);
  const status = hydrated ? openStatus(loc) : null;

  const { register, handleSubmit, formState } = useForm<Form>({
    resolver: zodResolver(schema),
    values: { guest: !s.signedIn, mode: s.fulfillment, name: "", phone: "", slot: "", street: "", unit: "", dropoff: "" },
    resetOptions: { keepDirtyValues: true },
  });
  const errors = formState.errors;

  const applyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    const p = PROMO_CODES[code];
    if (!p || p.scope === "shop") {
      setPromo(undefined);
      setPromoError(p ? "That code is for SUR SUPPLY orders only." : "We don't recognize that code. Try DAWN10 or FIRSTWAVE (demo codes).");
      return;
    }
    setPromo(code);
    setPromoError(null);
  };

  const onSubmit = handleSubmit((v) => {
    if (!cart.length) return;
    setPlacing(true);
    const slot = slots.find((x) => x.value === v.slot);
    const order = actions.placeCafeOrder({
      tipRate: tip,
      promo,
      useReward: useReward && canReward,
      scheduledFor: v.mode === "scheduled" && slot ? `Today, ${slot.label}` : undefined,
      address: v.mode === "delivery" ? [v.street, v.unit, v.dropoff && `(${v.dropoff})`].filter(Boolean).join(" ") : undefined,
      customerName: v.guest ? v.name : s.profile.name,
    });
    if (order) router.push(`/order/track/${order.id}`);
    else setPlacing(false);
  });

  if (hydrated && !cart.length && !placing)
    return (
      <div className="container-x grid min-h-[60vh] place-items-center py-20 text-center">
        <div>
          <p className="label text-accent-text">Checkout</p>
          <h1 className="display display-l mt-2">Your order is empty.</h1>
          <p className="mx-auto mt-3 max-w-sm text-muted">Start with your usual, or try something seasonal.</p>
          <Link href="/order" className="btn btn-primary mt-8">
            Browse the menu
          </Link>
        </div>
      </div>
    );

  return (
    <form onSubmit={onSubmit} noValidate className="container-x pb-16 pt-8">
      <Link href="/order" className="label inline-flex items-center gap-1.5 text-muted hover:text-[var(--fg)]">
        <ArrowLeft className="h-4 w-4" /> Back to menu
      </Link>
      <h1 className="display display-l mt-3">Checkout</h1>
      <DemoNote className="mt-3 max-w-2xl">Sandbox checkout. No payment is taken and no café receives this order. Production checkout runs through Square.</DemoNote>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_400px]">
        <div className="space-y-10">
          {/* Items */}
          <Section n="01" title="Your order" action={<Link href="/order" className="label link-u">Add more</Link>}>
            <ul className="divide-y divide-line">
              {cart.map((l) => {
                const item = menuItemById(l.selection.menuItemId)!;
                return (
                  <li key={l.lineId} className="flex gap-4 py-4">
                    <MenuThumb item={item} className="h-16 w-16 shrink-0 rounded-sm" />
                    <div className="min-w-0 flex-1">
                      <div className="flex justify-between gap-3">
                        <p className="font-semibold">{l.label}</p>
                        <p className="numeral text-lg">{money(l.unitPrice * l.selection.quantity)}</p>
                      </div>
                      <p className="text-sm text-muted">{l.detail}</p>
                      <div className="mt-2 flex items-center gap-2">
                        <Stepper value={l.selection.quantity} min={1} max={20} onChange={(n) => actions.updateDrinkQty(l.lineId, n)} label={l.label} />
                        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setTarget({ selection: l.selection, lineId: l.lineId })}>
                          <Pencil className="h-4 w-4" /> Edit
                        </button>
                        <button type="button" className="grid h-10 w-10 place-items-center rounded-full hover:bg-ink/5" onClick={() => actions.updateDrinkQty(l.lineId, 0)} aria-label={`Remove ${l.label}`}>
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </Section>

          {/* Fulfillment */}
          <Section n="02" title={delivery ? "Delivery" : s.fulfillment === "scheduled" ? "Scheduled pickup" : "Pickup"}>
            <div className="grid gap-2 sm:grid-cols-3" role="radiogroup" aria-label="Fulfillment">
              {[
                { id: "pickup", label: "Pickup ASAP", sub: `~${loc.pickupMinutes} min`, icon: Store },
                { id: "scheduled", label: "Schedule", sub: "Later today", icon: CalendarClock },
                { id: "delivery", label: "Delivery", sub: loc.delivery ? "+$3.99 · ~25 min" : "Not from this café", icon: Bike },
              ].map((f) => {
                const disabled = f.id === "delivery" && !loc.delivery;
                const on = s.fulfillment === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    disabled={disabled}
                    onClick={() => actions.setFulfillment(f.id as typeof s.fulfillment)}
                    className={`flex items-center gap-3 rounded-sm border p-3 text-left transition-colors disabled:opacity-40 ${on ? "border-ink bg-ink text-paper" : "border-line-strong hover:border-ink"}`}
                  >
                    <f.icon className="h-5 w-5 shrink-0" aria-hidden />
                    <span>
                      <span className="block text-sm font-semibold">{f.label}</span>
                      <span className={`block text-xs ${on ? "text-paper/70" : "text-muted"}`}>{f.sub}</span>
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="mt-4 flex flex-wrap items-baseline justify-between gap-2 rounded-sm bg-paper p-4">
              <div>
                <p className="font-semibold">{loc.name}</p>
                <p className="text-sm text-muted">
                  {loc.address}, {loc.city}
                </p>
                {status && <p className={`label mt-1 ${status.open ? "text-kelp" : "text-rust"}`}>{status.label}</p>}
              </div>
              <Link href="/order" className="label link-u">
                Change café
              </Link>
            </div>
            {hydrated && s.ops.orderingPaused.includes(loc.slug) && (
              <p className="mt-3 rounded-sm border border-rust/40 bg-rust/10 p-3 text-sm font-medium" role="alert">
                {loc.shortName} has paused mobile ordering. Change café to place this order.
              </p>
            )}
            {status && !status.open && (
              <p className="mt-3 rounded-sm border border-rust/40 bg-rust/5 p-3 text-sm" role="note">
                {loc.shortName} is closed right now. A live café would only take scheduled orders for opening time; this sandbox still lets you place a demo order so you can try the full flow.
              </p>
            )}
            {s.fulfillment === "scheduled" && (
              <Field label="Pickup time" error={errors.slot?.message} id="slot">
                {slots.length ? (
                  <select id="slot" className="field" {...register("slot")} aria-invalid={Boolean(errors.slot)}>
                    <option value="">Choose a time</option>
                    {slots.map((x) => (
                      <option key={x.value} value={x.value}>
                        Today, {x.label}
                      </option>
                    ))}
                  </select>
                ) : (
                  <p className="text-sm text-rust">No more pickup times today at {loc.shortName}. Try another café or pickup tomorrow when we open.</p>
                )}
              </Field>
            )}
            {delivery && (
              <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_140px]">
                <Field label="Street address" error={errors.street?.message} id="street">
                  <input id="street" className="field" autoComplete="street-address" {...register("street")} aria-invalid={Boolean(errors.street)} />
                </Field>
                <Field label="Apt / unit" id="unit">
                  <input id="unit" className="field" {...register("unit")} />
                </Field>
                <Field label="Drop-off notes" id="dropoff" className="sm:col-span-2">
                  <input id="dropoff" className="field" placeholder="Gate code, leave at door…" {...register("dropoff")} />
                </Field>
                <p className="text-xs text-muted sm:col-span-2">Demo delivery. In production, delivery would be fulfilled by a courier integration and limited to a set radius.</p>
              </div>
            )}
          </Section>

          {/* Details */}
          <Section n="03" title="Your details">
            {s.signedIn ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-sm bg-paper p-4">
                <p>
                  Ordering as <strong>{s.profile.name}</strong> · you&apos;ll earn about <strong>{Math.round((totals.subtotal - totals.discount) * clubConfig.pointsPerDollarCafe)}</strong> Ritual Club points (proposed rate)
                </p>
                <button type="button" className="label link-u" onClick={() => actions.signOut()}>
                  Check out as guest
                </button>
              </div>
            ) : (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Name for the order" error={errors.name?.message} id="name">
                    <input id="name" className="field" autoComplete="given-name" {...register("name")} aria-invalid={Boolean(errors.name)} />
                  </Field>
                  <Field label="Phone (optional, for pickup texts)" error={errors.phone?.message} id="phone">
                    <input id="phone" className="field" type="tel" autoComplete="tel" {...register("phone")} aria-invalid={Boolean(errors.phone)} />
                  </Field>
                </div>
                <button type="button" className="label link-u mt-3" onClick={() => requireMember("Sign in to earn Ritual Club points on this order.", () => {})}>
                  Have an account? Sign in to earn points
                </button>
              </>
            )}
          </Section>

          {/* Tip */}
          <Section n="04" title="Tip the crew">
            <div className="grid grid-cols-4 gap-2" role="radiogroup" aria-label="Tip">
              {TIPS.map((t) => (
                <button key={t} type="button" role="radio" aria-checked={tip === t} onClick={() => setTip(t)} className={`rounded-sm border py-3 text-center transition-colors ${tip === t ? "border-ink bg-ink text-paper" : "border-line-strong hover:border-ink"}`}>
                  <span className="numeral block text-xl">{t === 0 ? "None" : `${t * 100}%`}</span>
                  <span className="text-xs opacity-70">{money(totals.subtotal * t)}</span>
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-muted">100% of tips go to the café team.</p>
          </Section>

          {/* Promo + rewards */}
          <Section n="05" title="Promos & rewards">
            <div className="flex gap-2">
              <label htmlFor="promo" className="sr-only">
                Promo code
              </label>
              <div className="relative flex-1">
                <Tag className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
                <input id="promo" className="field pl-9 uppercase" value={promoInput} onChange={(e) => setPromoInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), applyPromo())} placeholder="Promo code" aria-describedby="promo-msg" />
              </div>
              <button type="button" className="btn btn-ghost" onClick={applyPromo}>
                Apply
              </button>
            </div>
            <p id="promo-msg" className={`mt-2 text-sm ${promoError ? "text-rust" : "text-kelp"}`} role="status">
              {promoError ?? (promo && totals.promoLabel ? `${promo} applied — ${totals.promoLabel}` : "")}
            </p>
            {s.signedIn && (
              <label className={`mt-3 flex cursor-pointer items-center gap-3 rounded-sm border p-4 ${canReward ? "border-line-strong" : "border-line opacity-60"}`}>
                <input type="checkbox" className="h-5 w-5 accent-[var(--color-sunrise)]" checked={useReward && canReward} disabled={!canReward} onChange={(e) => setUseReward(e.target.checked)} />
                <Gift className="h-5 w-5 shrink-0" aria-hidden />
                <span className="flex-1">
                  <span className="block font-semibold">Use “{rewardsCatalog[0].title}”</span>
                  <span className="block text-sm text-muted">
                    {rewardCost.toLocaleString()} pts · you have {balance.toLocaleString()} {canReward ? "· covers your lowest-priced item" : `· ${(rewardCost - balance).toLocaleString()} to go`}
                  </span>
                </span>
              </label>
            )}
          </Section>

          {/* Payment */}
          <Section n="06" title="Payment">
            <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Payment method">
              {PAYMENTS.map((p) => (
                <button key={p.id} type="button" role="radio" aria-checked={payment === p.id} onClick={() => setPayment(p.id)} className={`flex h-14 items-center justify-center gap-2 rounded-sm border font-semibold transition-colors ${payment === p.id ? "border-ink bg-ink text-paper" : "border-line-strong hover:border-ink"}`}>
                  {p.id === "card" && <CreditCard className="h-4 w-4" aria-hidden />}
                  {p.label}
                </button>
              ))}
            </div>
            <p className="mt-3 flex items-start gap-2 text-xs text-muted">
              <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
              Integration point: Square Web Payments SDK renders the Apple Pay, Google Pay and card fields so card data never touches Sur&apos;s servers. In this sandbox no payment details are collected.
            </p>
          </Section>
        </div>

        {/* Summary */}
        <aside className="lg:sticky lg:top-[calc(var(--nav-h)+1.5rem)] lg:self-start" aria-label="Order summary">
          <div className="rounded-sm border border-line-strong bg-paper p-5">
            <h2 className="label-lg">Summary</h2>
            <dl className="mt-4 space-y-2 text-sm">
              <Row k={`Subtotal · ${cart.reduce((n, l) => n + l.selection.quantity, 0)} items`} v={money(totals.subtotal)} />
              {totals.discount > 0 && <Row k="Discounts" v={`−${money(totals.discount)}`} accent />}
              {delivery && <Row k="Delivery" v={money(totals.deliveryFee)} />}
              <Row k="Tax (est. 7.75%)" v={money(totals.tax)} />
              <Row k="Tip" v={money(totals.tip)} />
            </dl>
            <div className="mt-4 flex items-baseline justify-between border-t border-line-strong pt-4">
              <span className="label-lg">Total</span>
              <span className="numeral text-4xl">{money(totals.total)}</span>
            </div>
            <button type="submit" className="btn btn-primary mt-5 w-full justify-between" disabled={placing || !cart.length || (hydrated && s.ops.orderingPaused.includes(loc.slug))}>
              <span>{placing ? "Placing…" : `Place sandbox order`}</span>
              <span className="numeral text-lg">{money(totals.total)}</span>
            </button>
            {Object.keys(errors).length > 0 && (
              <p className="mt-3 text-sm text-rust" role="alert">
                Check the highlighted fields above.
              </p>
            )}
            <p className="mt-3 text-center text-xs text-muted">Sandbox · not a real order · nothing is charged</p>
          </div>
        </aside>
      </div>
      <DrinkCustomizer target={target} onClose={() => setTarget(null)} />
    </form>
  );
}

function Section({ n, title, action, children }: { n: string; title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section aria-labelledby={`sec-${n}`}>
      <div className="mb-4 flex items-baseline justify-between border-b border-line-strong pb-2">
        <h2 id={`sec-${n}`} className="flex items-baseline gap-3">
          <span className="numeral text-xl text-muted">{n}</span>
          <span className="display text-3xl">{title}</span>
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
}

function Field({ label, error, id, children, className = "" }: { label: string; error?: string; id: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`mt-4 ${className}`}>
      <label htmlFor={id} className="label mb-1.5 block">
        {label}
      </label>
      {children}
      {error && (
        <p className="mt-1 text-sm text-rust" id={`${id}-error`}>
          {error}
        </p>
      )}
    </div>
  );
}

function Row({ k, v, accent }: { k: string; v: string; accent?: boolean }) {
  return (
    <div className={`flex justify-between ${accent ? "text-kelp" : ""}`}>
      <dt>{k}</dt>
      <dd className="tabular-nums">{v}</dd>
    </div>
  );
}
