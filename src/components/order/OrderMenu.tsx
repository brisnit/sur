"use client";

import { ArrowRight, Bike, CalendarClock, ChevronDown, Clock, Pencil, Plus, ShoppingBag, Store } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Photo } from "@/components/media/Photo";
import { athleteBySlug } from "@/content/athletes";
import { menu, menuCategories, menuItemById, unavailableAt } from "@/content/menu";
import { locationBySlug } from "@/content/places";
import { openStatus } from "@/lib/hours";
import { cafeTotals, describeSelection, money, unitPrice } from "@/lib/pricing";
import { actions, useDemo, useHydrated, type DemoState } from "@/lib/store";
import type { DrinkSelection, MenuItem } from "@/lib/types";
import { ActiveOrderStrip } from "./ActiveOrderStrip";
import { DrinkCustomizer, Stepper, type CustomizerTarget } from "./DrinkCustomizer";
import { LocationPicker } from "./LocationPicker";
import { MenuThumb } from "./MenuThumb";

const fulfillmentOptions = [
  { id: "pickup", label: "Pickup", icon: Store },
  { id: "scheduled", label: "Schedule", icon: CalendarClock },
  { id: "delivery", label: "Delivery", icon: Bike },
] as const;

export function OrderMenu() {
  const s = useDemo();
  const hydrated = useHydrated();
  const router = useRouter();
  const params = useSearchParams();
  const [target, setTarget] = useState<CustomizerTarget | null>(null);
  const [picker, setPicker] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);
  const handled = useRef<string | null>(null);

  const loc = locationBySlug(s.cafeLocation) ?? locationBySlug("san-clemente")!;
  const unavailable = useMemo(() => new Set(unavailableAt[loc.slug] ?? []), [loc.slug]);
  const status = hydrated ? openStatus(loc) : null;

  // Deep links: ?location= · ?item= · ?ritual=<athlete>[&edit=1] · ?customize=usual
  useEffect(() => {
    if (!hydrated) return;
    const key = params.toString();
    if (!key || handled.current === key) return;
    handled.current = key;
    /* eslint-disable react-hooks/set-state-in-effect -- one-time handoff from a deep link (?item, ?ritual…), then the URL is cleaned */
    const location = params.get("location");
    if (location && locationBySlug(location)) actions.setCafeLocation(location);
    const item = params.get("item");
    if (item && menuItemById(item)) setTarget({ selection: { menuItemId: item, quantity: 1 } });
    const ritual = params.get("ritual");
    const athlete = ritual ? athleteBySlug(ritual) : undefined;
    if (athlete) {
      const first = athlete.name.split(" ")[0];
      if (params.get("edit")) setTarget({ selection: athlete.ritual.order, context: `${first}'s usual — make it yours` });
      else {
        actions.addDrink(athlete.ritual.order);
        setBanner(`${first}'s usual is in your order. Shared by a fictional demo athlete.`);
      }
    }
    if (params.get("customize") === "usual" && s.favorites[0]) setTarget({ selection: s.favorites[0].selection, context: s.favorites[0].name });
    /* eslint-enable react-hooks/set-state-in-effect */
    router.replace("/order", { scroll: false });
  }, [hydrated, params, router, s.favorites]);

  // Delivery isn't offered everywhere.
  useEffect(() => {
    if (hydrated && s.fulfillment === "delivery" && !loc.delivery) actions.setFulfillment("pickup");
  }, [hydrated, s.fulfillment, loc.delivery]);

  const grouped = useMemo(() => menuCategories.map((c) => ({ category: c, items: menu.filter((m) => m.category === c) })).filter((g) => g.items.length), []);
  const [activeCat, setActiveCat] = useState<string>(grouped[0].category);
  useEffect(() => {
    const els = grouped.map((g) => document.getElementById(catId(g.category))).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (vis) setActiveCat(vis.target.getAttribute("data-cat")!);
      },
      { rootMargin: "-140px 0px -60% 0px" },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [grouped]);
  useEffect(() => {
    document.getElementById(`chip-${catId(activeCat)}`)?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [activeCat]);

  const cart = hydrated ? s.cafeCart : [];
  const totals = cafeTotals(cart, { delivery: s.fulfillment === "delivery" });
  const count = cart.reduce((n, l) => n + l.selection.quantity, 0);

  return (
    <>
      {/* ——— Header ——— */}
      <section className="theme-ink relative overflow-hidden">
        <Photo id={loc.image} alt="" className="absolute inset-0 opacity-35" sizes="100vw" preload />
        <div className="absolute inset-0 bg-gradient-to-t from-espresso via-espresso/70 to-espresso/30" />
        <div className="container-x relative pb-8 pt-10 md:pb-12 md:pt-16">
          <p className="label text-sunrise">Order ahead · Sandbox</p>
          <h1 className="display display-l mt-2 leading-[0.85]">Your order,<br />your way.</h1>
          <div className="mt-8 grid gap-3 md:grid-cols-[1fr_auto] md:items-end">
            <button type="button" onClick={() => setPicker(true)} className="group flex items-center gap-4 rounded-sm border border-paper/25 bg-espresso/50 p-4 text-left backdrop-blur transition-colors hover:border-paper/60 md:max-w-md">
              <span className="min-w-0 flex-1">
                <span className="label text-paper/60">Ordering from</span>
                <span className="display mt-0.5 block text-3xl leading-none">{loc.shortName}</span>
                <span className="mt-1 block truncate text-sm text-paper/70">{loc.address}</span>
                <span className="label mt-2 flex items-center gap-1.5 text-paper/80">
                  <span className={`h-1.5 w-1.5 rounded-full ${status ? (status.open ? "bg-seafoam" : "bg-sunrise") : "bg-paper/40"}`} aria-hidden />
                  {status ? status.label : loc.hours}
                </span>
              </span>
              <span className="label flex items-center gap-1 text-paper/80 group-hover:text-paper">
                Change <ChevronDown className="h-4 w-4" />
              </span>
            </button>
            <div className="inline-grid grid-cols-3 rounded-full border border-paper/25 bg-espresso/50 p-1 backdrop-blur" role="radiogroup" aria-label="How do you want it?">
              {fulfillmentOptions.map((f) => {
                const disabled = f.id === "delivery" && !loc.delivery;
                const on = s.fulfillment === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    disabled={disabled}
                    title={disabled ? `Delivery isn't available from ${loc.shortName}` : undefined}
                    onClick={() => actions.setFulfillment(f.id)}
                    className={`label flex items-center justify-center gap-1.5 rounded-full px-4 py-2.5 transition-colors disabled:opacity-35 ${on ? "bg-paper text-espresso" : "hover:bg-paper/10"}`}
                  >
                    <f.icon className="h-4 w-4" aria-hidden /> {f.label}
                  </button>
                );
              })}
            </div>
          </div>
          <p className="mt-3 flex items-center gap-1.5 text-sm text-paper/70">
            <Clock className="h-4 w-4" aria-hidden />
            {s.fulfillment === "pickup" && `Ready in about ${loc.pickupMinutes} minutes after you order.`}
            {s.fulfillment === "scheduled" && "Pick a time at checkout. We start it so it's fresh when you walk in."}
            {s.fulfillment === "delivery" && "Demo delivery within 3 miles · $3.99 fee · about 25 minutes."}
          </p>
        </div>
      </section>

      <ActiveOrderStrip />
      {hydrated && (s.ops.orderingPaused.includes(loc.slug) || s.ops.cafeNotices[loc.slug]) && (
        <div className="border-b border-line bg-lowers/25" role="status">
          <p className="container-x py-3 text-sm">
            <strong>{loc.shortName}:</strong>{" "}
            {s.ops.orderingPaused.includes(loc.slug) ? "Mobile ordering is paused right now. You can still browse the menu, or pick another café." : null} {s.ops.cafeNotices[loc.slug]}
          </p>
        </div>
      )}
      {banner && (
        <div className="bg-sunrise text-espresso" role="status">
          <div className="container-x flex flex-wrap items-center justify-between gap-3 py-3">
            <p className="font-medium">{banner}</p>
            <div className="flex gap-2">
              <Link href="/order/checkout" className="btn btn-ink btn-sm">
                Checkout <ArrowRight className="h-4 w-4" />
              </Link>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setBanner(null)}>
                Keep browsing
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="container-x grid gap-10 pb-40 lg:grid-cols-[1fr_360px] lg:pb-20">
        <div className="min-w-0">
          {hydrated && <Usuals s={s} onEdit={setTarget} />}

          {/* sticky category nav */}
          <nav aria-label="Menu categories" className="sticky top-[var(--nav-h)] z-20 -mx-[var(--gutter)] mt-6 border-b rule bg-[var(--bg)]/95 px-[var(--gutter)] backdrop-blur">
            <ul className="scrollbar-none flex gap-1 overflow-x-auto py-3">
              {grouped.map((g) => (
                <li key={g.category}>
                  <a id={`chip-${catId(g.category)}`} href={`#${catId(g.category)}`} className="chip whitespace-nowrap" aria-current={activeCat === g.category ? "true" : undefined} data-active={activeCat === g.category}>
                    {g.category}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {grouped.map((g) => (
            <section key={g.category} id={catId(g.category)} data-cat={g.category} className="scroll-mt-[calc(var(--nav-h)+4.5rem)] pt-10" aria-labelledby={`h-${catId(g.category)}`}>
              <h2 id={`h-${catId(g.category)}`} className="display display-s mb-4">
                {g.category}
              </h2>
              <ul className="grid gap-x-6 md:grid-cols-2">
                {g.items.map((m) => (
                  <li key={m.id}>
                    <MenuRow item={m} unavailableAt={unavailable.has(m.id) ? loc.shortName : undefined} onOpen={() => setTarget({ selection: { menuItemId: m.id, quantity: 1 } })} />
                  </li>
                ))}
              </ul>
            </section>
          ))}
          <p className="mt-10 border-t rule pt-4 text-xs text-muted">
            Demonstration menu and prices. In production the menu, modifiers, availability and taxes sync from Sur&apos;s Square catalog. Orders placed here are sandbox orders — nothing is charged and no café receives them.
          </p>
        </div>

        {/* desktop cart */}
        <aside className="hidden lg:block" aria-label="Your order">
          <div className="sticky top-[calc(var(--nav-h)+1.5rem)] mt-8 rounded-sm border border-line-strong bg-paper p-5">
            <h2 className="label-lg flex items-center gap-2">
              <ShoppingBag className="h-4 w-4" aria-hidden /> Your order
            </h2>
            {cart.length === 0 ? (
              <p className="mt-4 text-sm text-muted">Nothing yet. Tap anything on the menu to build it your way.</p>
            ) : (
              <>
                <ul className="mt-3 max-h-[46vh] divide-y divide-line overflow-y-auto">
                  {cart.map((l) => (
                    <li key={l.lineId} className="py-3">
                      <div className="flex justify-between gap-3">
                        <button type="button" className="min-w-0 text-left" onClick={() => setTarget({ selection: l.selection, lineId: l.lineId })}>
                          <span className="block font-semibold hover:underline">{l.label}</span>
                          <span className="block text-xs text-muted">{l.detail}</span>
                        </button>
                        <span className="numeral text-lg">{money(l.unitPrice * l.selection.quantity)}</span>
                      </div>
                      <div className="mt-2 scale-90 origin-left">
                        <Stepper value={l.selection.quantity} min={0} max={20} onChange={(n) => actions.updateDrinkQty(l.lineId, n)} label={l.label} />
                      </div>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 flex justify-between border-t rule pt-3 text-sm">
                  <span>Subtotal</span>
                  <span className="numeral text-lg">{money(totals.subtotal)}</span>
                </div>
                <Link href="/order/checkout" className="btn btn-primary mt-4 w-full justify-between">
                  <span>Checkout</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </>
            )}
          </div>
        </aside>
      </div>

      {/* mobile cart bar */}
      {count > 0 && (
        <div className="fixed inset-x-0 bottom-[calc(var(--tab-h)+var(--safe-b)+0.5rem)] z-40 px-3 lg:hidden">
          <Link href="/order/checkout" className="flex items-center justify-between rounded-full bg-sunrise px-5 py-3.5 text-espresso shadow-[0_12px_32px_-12px_rgba(0,0,0,0.5)]">
            <span className="label-lg flex items-center gap-2">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-espresso text-xs text-paper">{count}</span>
              View order
            </span>
            <span className="numeral text-xl">{money(totals.subtotal)}</span>
          </Link>
        </div>
      )}

      <DrinkCustomizer target={target} onClose={() => setTarget(null)} unavailable={target ? unavailable.has(target.selection.menuItemId) : false} />
      <LocationPicker open={picker} onClose={() => setPicker(false)} current={loc.slug} />
    </>
  );
}

const catId = (c: string) => `cat-${c.toLowerCase().replace(/[^a-z]+/g, "-")}`;

function MenuRow({ item, unavailableAt, onOpen }: { item: MenuItem; unavailableAt?: string; onOpen: () => void }) {
  return (
    <button type="button" onClick={onOpen} className={`group flex w-full items-center gap-4 border-b rule py-4 text-left ${unavailableAt ? "opacity-55" : ""}`}>
      <MenuThumb item={item} className="h-20 w-20 shrink-0 rounded-sm" />
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-2">
          <span className="font-semibold group-hover:underline">{item.name}</span>
          {item.popular && <span className="label rounded-full bg-sand px-2 py-0.5 text-[10px]">Popular</span>}
          {item.seasonal && <span className="label rounded-full bg-sunrise/25 px-2 py-0.5 text-[10px]">Seasonal</span>}
          {item.tags?.map((t) => (
            <span key={t} className="label rounded-full bg-ink px-2 py-0.5 text-[10px] text-paper">
              {t}
            </span>
          ))}
        </span>
        <span className="mt-0.5 line-clamp-2 block text-sm text-muted">{item.description}</span>
        <span className="mt-1 flex items-center gap-2">
          <span className="numeral text-lg">{money(item.price)}</span>
          {unavailableAt && <span className="label text-rust">Not at {unavailableAt}</span>}
        </span>
      </span>
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line-strong transition-colors group-hover:bg-ink group-hover:text-paper" aria-hidden>
        <Plus className="h-4 w-4" />
      </span>
    </button>
  );
}

function Usuals({ s, onEdit }: { s: DemoState; onEdit: (t: CustomizerTarget) => void }) {
  const recent = s.orders.slice(0, 2);
  if (!s.favorites.length && !recent.length) return null;
  const add = (sel: DrinkSelection) => actions.addDrink(sel);
  return (
    <section className="mt-8" aria-labelledby="usuals">
      <h2 id="usuals" className="label-lg mb-3">
        Your usuals
      </h2>
      <ul className="snap-row scrollbar-none -mx-[var(--gutter)] flex gap-3 overflow-x-auto px-[var(--gutter)] pb-2">
        {s.favorites.map((f) => {
          const d = describeSelection(f.selection);
          return (
            <li key={f.id} className="w-[260px] shrink-0 snap-start rounded-sm border border-line-strong bg-paper p-4">
              <p className="label text-accent-text">Favorite</p>
              <p className="mt-1 font-semibold">{f.name}</p>
              <p className="line-clamp-1 text-sm text-muted">
                {d.label} · {d.detail}
              </p>
              <div className="mt-3 flex items-center gap-2">
                <button type="button" className="btn btn-ink btn-sm" onClick={() => add(f.selection)}>
                  <Plus className="h-4 w-4" /> {money(unitPrice(f.selection))}
                </button>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => onEdit({ selection: f.selection, context: f.name })} aria-label={`Customize ${f.name}`}>
                  <Pencil className="h-4 w-4" />
                </button>
              </div>
            </li>
          );
        })}
        {recent.map((o) => (
          <li key={o.id} className="w-[260px] shrink-0 snap-start rounded-sm border border-line bg-paper/60 p-4">
            <p className="label text-muted">Order {o.number}</p>
            <p className="mt-1 line-clamp-2 font-semibold">{o.lines.map((l) => l.label).join(", ")}</p>
            <p className="text-sm text-muted">{locationBySlug(o.location)?.shortName}</p>
            <button type="button" className="btn btn-ghost btn-sm mt-3" onClick={() => o.lines.forEach((l, i) => actions.addDrink(l.selection, { silent: i < o.lines.length - 1 }))}>
              Order again
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
