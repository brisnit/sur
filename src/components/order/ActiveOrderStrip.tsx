"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { locationBySlug } from "@/content/places";
import { activeOrder, orderStage, useDemo, useHydrated } from "@/lib/store";

const stageLabel = { received: "Received", preparing: "Being made", ready: "Ready for pickup", out_for_delivery: "On the way", completed: "Completed", delivered: "Delivered", cancelled: "Cancelled" } as const;

/** Inline indicator used on /order, where the floating pill is hidden to make room for the cart bar. */
export function ActiveOrderStrip() {
  const s = useDemo();
  const hydrated = useHydrated();
  const [now, setNow] = useState(0);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 3000);
    return () => clearInterval(t);
  }, []);
  const o = hydrated && now ? activeOrder(s, now) : undefined;
  if (!o) return null;
  const stage = orderStage(o, s.completedOrders, now);
  return (
    <Link href={`/order/track/${o.id}`} className="block bg-kelp text-paper" aria-live="polite">
      <span className="container-x flex items-center justify-between gap-3 py-3">
        <span className="flex items-center gap-3">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-seafoam opacity-75 motion-reduce:animate-none" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-seafoam" />
          </span>
          <span className="label-lg">
            {o.number} · {stageLabel[stage]}
          </span>
          <span className="hidden text-sm text-paper/75 sm:inline">{locationBySlug(o.location)?.shortName}</span>
        </span>
        <span className="label flex items-center gap-1">
          Track <ArrowRight className="h-4 w-4" />
        </span>
      </span>
    </Link>
  );
}
