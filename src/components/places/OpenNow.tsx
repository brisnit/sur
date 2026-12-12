"use client";

import { useEffect, useState } from "react";
import { openStatus } from "@/lib/hours";
import type { CafeLocation } from "@/lib/types";

/** Open/closed is computed on the client so prerendered pages never bake in a stale time. */
export function OpenNow({ loc, className = "" }: { loc: CafeLocation; className?: string }) {
  const [st, setSt] = useState<ReturnType<typeof openStatus> | null>(null);
  useEffect(() => {
    const tick = () => setSt(openStatus(loc));
    tick();
    const t = setInterval(tick, 60_000);
    return () => clearInterval(t);
  }, [loc]);
  return (
    <span className={`label inline-flex items-center gap-1.5 ${className}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${st ? (st.open ? "bg-kelp" : "bg-rust") : "bg-current opacity-40"}`} aria-hidden />
      {st ? st.label : loc.hours}
    </span>
  );
}
