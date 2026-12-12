"use client";

import { Check, Coffee, MapPin, Navigation, Package, Sparkles } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { locationBySlug } from "@/content/places";
import { money } from "@/lib/pricing";
import { actions, orderStage, useDemo, useHydrated } from "@/lib/store";
import type { OrderStatus } from "@/lib/types";

const pickupSteps: { id: OrderStatus; label: string; sub: string }[] = [
  { id: "received", label: "Received", sub: "The café has your order." },
  { id: "preparing", label: "Preparing", sub: "Shots are pulling. Milk is steaming." },
  { id: "ready", label: "Ready", sub: "Grab it from the pickup shelf." },
  { id: "completed", label: "Completed", sub: "Enjoy. Go get outside." },
];
const deliverySteps: { id: OrderStatus; label: string; sub: string }[] = [
  { id: "received", label: "Received", sub: "The café has your order." },
  { id: "preparing", label: "Preparing", sub: "Being made and sealed for the trip." },
  { id: "out_for_delivery", label: "On the way", sub: "Your courier is heading over." },
  { id: "delivered", label: "Delivered", sub: "Enjoy. Go get outside." },
];

export function OrderTracker({ id }: { id: string }) {
  const s = useDemo();
  const hydrated = useHydrated();
  const [now, setNow] = useState(0);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  if (!hydrated || !now) return <div className="min-h-[70vh] bg-espresso" aria-busy="true" />;
  const order = s.orders.find((o) => o.id === id);
  if (!order)
    return (
      <div className="container-x grid min-h-[60vh] place-items-center py-20 text-center">
        <div>
          <h1 className="display display-l">We can&apos;t find that order.</h1>
          <p className="mt-3 text-muted">Demo orders live in this browser. If you reset the demo, past orders are cleared.</p>
          <Link href="/order" className="btn btn-primary mt-8">
            Start a new order
          </Link>
        </div>
      </div>
    );

  const loc = locationBySlug(order.location)!;
  const stage = orderStage(order, s.completedOrders, now);
  const steps = order.fulfillment === "delivery" ? deliverySteps : pickupSteps;
  const idx = Math.max(0, steps.findIndex((x) => x.id === stage));
  const done = stage === "completed" || stage === "delivered";
  const headline = { received: "Got it.", preparing: "On the bar.", ready: "It's ready.", out_for_delivery: "On its way.", completed: "Enjoy it.", delivered: "Delivered.", cancelled: "Cancelled." }[stage];
  const maps = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${loc.address}, ${loc.city}`)}`;

  return (
    <div>
      <section className="theme-ink relative overflow-hidden">
        <div className="container-x relative pb-12 pt-10 md:pb-16 md:pt-16">
          <div className="flex flex-wrap items-center gap-3">
            <p className="label text-sunrise">Order {order.number}</p>
            <span className="label rounded-full border border-paper/30 px-2.5 py-1 text-paper/80">Sandbox order · not sent to a café</span>
          </div>
          <motion.h1 key={stage} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="display display-xl mt-3 leading-[0.82]" aria-live="polite">
            {headline}
          </motion.h1>
          <p className="mt-3 text-lg text-paper/80">
            {order.customerName ? `${order.customerName}, ` : ""}
            {steps[idx].sub}
            {order.scheduledFor && !done && ` Scheduled for ${order.scheduledFor}.`}
          </p>

          {/* progress */}
          <ol className="mt-10 grid grid-cols-4 gap-2" aria-label="Order progress">
            {steps.map((st, i) => {
              const reached = i <= idx;
              const current = i === idx && !done;
              return (
                <li key={st.id} aria-current={current ? "step" : undefined}>
                  <div className="relative h-1.5 overflow-hidden rounded-full bg-paper/15">
                    <motion.div className="absolute inset-y-0 left-0 rounded-full bg-sunrise" initial={false} animate={{ width: reached ? "100%" : "0%" }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }} />
                    {current && <span className="absolute inset-0 animate-[shimmer_1.6s_linear_infinite] bg-gradient-to-r from-transparent via-paper/40 to-transparent motion-reduce:hidden" />}
                  </div>
                  <p className={`label mt-3 flex items-center gap-1.5 ${reached ? "text-paper" : "text-paper/45"}`}>
                    {i < idx || done ? <Check className="h-3.5 w-3.5" aria-hidden /> : null}
                    {st.label}
                  </p>
                </li>
              );
            })}
          </ol>
          <p className="mt-4 text-xs text-paper/50">Demo timeline is accelerated: about 15 seconds per stage.</p>

          {stage === "ready" && (
            <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="mt-8 flex flex-wrap items-center gap-4 rounded-sm bg-sunrise p-5 text-espresso">
              <Coffee className="h-8 w-8" aria-hidden />
              <div className="flex-1">
                <p className="display text-3xl leading-none">Pickup shelf · {loc.shortName}</p>
                <p className="text-sm">Look for “{order.customerName ?? order.number}”.</p>
              </div>
              <button type="button" className="btn btn-ink" onClick={() => actions.markPickedUp(order.id)}>
                I picked it up
              </button>
            </motion.div>
          )}
          {done && order.pointsEarned > 0 && s.signedIn && (
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mt-8 flex flex-wrap items-center gap-4 rounded-sm border border-paper/25 p-5">
              <Sparkles className="h-7 w-7 text-sunrise" aria-hidden />
              <p className="flex-1">
                <span className="numeral text-3xl">+{order.pointsEarned}</span> Ritual Club points and a {loc.shortName} passport stamp.
              </p>
              <Link href="/club" className="btn btn-light btn-sm">
                See your passport
              </Link>
            </motion.div>
          )}
        </div>
      </section>

      <div className="container-x grid gap-10 py-12 lg:grid-cols-[1fr_380px]">
        <section aria-labelledby="items">
          <h2 id="items" className="label-lg mb-3">
            Items
          </h2>
          <ul className="divide-y divide-line border-y border-line">
            {order.lines.map((l) => (
              <li key={l.lineId} className="flex justify-between gap-4 py-3">
                <span>
                  <span className="font-semibold">
                    {l.selection.quantity > 1 && `${l.selection.quantity}× `}
                    {l.label}
                  </span>
                  <span className="block text-sm text-muted">{l.detail}</span>
                </span>
                <span className="tabular-nums">{money(l.unitPrice * l.selection.quantity)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-4 space-y-1.5 text-sm">
            <div className="flex justify-between">
              <dt>Subtotal</dt>
              <dd className="tabular-nums">{money(order.subtotal)}</dd>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-kelp">
                <dt>Discounts</dt>
                <dd className="tabular-nums">−{money(order.discount)}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt>Tax</dt>
              <dd className="tabular-nums">{money(order.tax)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Tip</dt>
              <dd className="tabular-nums">{money(order.tip)}</dd>
            </div>
            <div className="flex justify-between border-t border-line-strong pt-2 text-base font-semibold">
              <dt>Total (sandbox)</dt>
              <dd className="tabular-nums">{money(order.total)}</dd>
            </div>
          </dl>
          <button
            type="button"
            className="btn btn-ghost mt-6"
            onClick={() => order.lines.forEach((l, i) => actions.addDrink(l.selection, { silent: i < order.lines.length - 1 }))}
          >
            Order this again
          </button>
        </section>

        <aside className="space-y-4">
          <div className="rounded-sm border border-line-strong bg-paper p-5">
            <p className="label text-muted">{order.fulfillment === "delivery" ? "Delivering from" : "Pickup at"}</p>
            <p className="display mt-1 text-3xl">{loc.shortName}</p>
            <p className="text-sm text-muted">
              {loc.address}, {loc.city}
            </p>
            {order.deliveryAddress && (
              <p className="mt-3 flex items-start gap-2 text-sm">
                <Package className="mt-0.5 h-4 w-4 shrink-0" aria-hidden /> To: {order.deliveryAddress}
              </p>
            )}
            <div className="mt-4 flex flex-wrap gap-2">
              <a href={maps} target="_blank" rel="noopener noreferrer" className="btn btn-ink btn-sm">
                <Navigation className="h-4 w-4" aria-hidden /> Directions
              </a>
              <Link href={`/locations/${loc.slug}`} className="btn btn-ghost btn-sm">
                <MapPin className="h-4 w-4" aria-hidden /> Café info
              </Link>
            </div>
          </div>
          <p className="text-xs text-muted">
            Production: status updates arrive from Square order webhooks, with push or SMS notifications when the order is ready. This demo derives the status from elapsed time.
          </p>
        </aside>
      </div>
    </div>
  );
}
