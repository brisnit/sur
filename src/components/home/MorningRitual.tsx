"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Clock, MapPin, RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import { ConditionsCard } from "@/components/conditions/ConditionsCard";
import { Photo } from "@/components/media/Photo";
import { menuItemById } from "@/content/menu";
import { locationBySlug } from "@/content/places";
import { describeSelection, money, unitPrice } from "@/lib/pricing";
import { actions, useDemo, useHydrated } from "@/lib/store";

const TZ = "America/Los_Angeles";

function useLocalClock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 15_000);
    return () => clearInterval(t);
  }, []);
  return now;
}

export function MorningRitual() {
  const s = useDemo();
  const hydrated = useHydrated();
  const router = useRouter();
  const now = useLocalClock();
  const hour = now ? Number(now.toLocaleString("en-US", { timeZone: TZ, hour: "numeric", hour12: false })) : 7;
  const greeting = hour < 5 ? "Up early" : hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const loc = locationBySlug(s.profile.favoriteLocation) ?? locationBySlug("san-clemente")!;
  const usual = s.favorites[0];
  const lastOrder = s.orders[0];
  const usualItem = usual && menuItemById(usual.selection.menuItemId);
  const desc = usual ? describeSelection(usual.selection) : null;
  const open = hour >= loc.open[0] && hour < loc.open[1];
  const name = hydrated && s.signedIn ? s.profile.name : null;

  const reorder = () => {
    if (!usual) return;
    actions.setCafeLocation(loc.slug);
    actions.addDrink(usual.selection, { silent: true });
    router.push("/order/checkout");
  };

  return (
    <section className="relative border-b rule" aria-labelledby="ritual-title">
      <div className="container-x grid gap-10 py-14 md:py-20 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7">
          <p className="label flex flex-wrap items-center gap-x-4 gap-y-1 text-muted">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5" /> {loc.shortName}, CA
            </span>
            <span className="inline-flex items-center gap-1.5 tabular-nums" suppressHydrationWarning>
              <Clock className="h-3.5 w-3.5" /> {now ? now.toLocaleTimeString("en-US", { timeZone: TZ, hour: "numeric", minute: "2-digit" }) : "—"}
            </span>
          </p>
          <h2 id="ritual-title" className="display display-l mt-4" suppressHydrationWarning>
            {greeting}
            {name ? (
              <>
                , <span className="text-accent-text">{name}</span>.
              </>
            ) : (
              "."
            )}
          </h2>

          {hydrated && usual && usualItem && desc ? (
            <div className="mt-8 grid gap-6 border-t border-line-strong pt-6 sm:grid-cols-[160px_1fr]">
              <Photo id={usualItem.image ?? "coffee-iced-terrace"} alt={usualItem.name} className="aspect-square w-32 sm:w-auto" sizes="160px" />
              <div>
                <p className="serif text-2xl italic text-muted">Your usual?</p>
                <p className="display display-s mt-1">{desc.label}</p>
                <p className="mt-1 text-muted">{desc.detail}</p>
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <button onClick={reorder} className="btn btn-primary">
                    <RotateCcw className="h-4 w-4" /> Order again · {money(unitPrice(usual.selection))}
                  </button>
                  <Link href={`/order?customize=usual`} className="btn btn-ghost">
                    Customize
                  </Link>
                </div>
                <p className="mt-4 text-sm text-muted">
                  {open ? (
                    <>
                      Ready in about <strong className="text-fg">{loc.pickupMinutes} min</strong> at {loc.shortName} · {loc.address}
                    </>
                  ) : (
                    <>
                      {loc.shortName} is closed now ({loc.hours}). <Link className="underline" href="/order">Schedule a pickup</Link>.
                    </>
                  )}
                </p>
                {lastOrder && <p className="label mt-3 text-[10px] text-muted">Last order {lastOrder.number} · {new Date(lastOrder.placedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</p>}
              </div>
            </div>
          ) : (
            <div className="mt-8 border-t border-line-strong pt-6">
              <p className="lede max-w-lg text-muted">Pick your local, save your usual and it'll be one tap from here every morning.</p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link href="/order" className="btn btn-primary">
                  Start an order <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/onboarding" className="btn btn-ghost">
                  Personalize Sur
                </Link>
              </div>
            </div>
          )}
        </div>

        <aside className="lg:col-span-5" aria-label="Morning surf report">
          <div className="h-full bg-surface p-5 md:p-7">
            <div className="mb-5 flex items-center justify-between">
              <p className="label">Morning report</p>
              <Link href="/explore" className="label link-u text-muted">
                See conditions
              </Link>
            </div>
            <ConditionsCard region={loc.surfRegion} variant="full" />
            <div className="mt-6 flex gap-3 border-t rule pt-5">
              <Link href="/watch/dawn-patrol-san-clemente" className="group flex flex-1 items-center gap-3">
                <Photo id="coast-sunrise-glass" alt="" className="h-12 w-12 shrink-0" sizes="48px" />
                <span className="text-sm leading-snug">
                  <span className="label block text-accent-text">For this morning</span>
                  <span className="font-semibold group-hover:underline">Dawn Patrol, Ep 1</span>
                </span>
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
