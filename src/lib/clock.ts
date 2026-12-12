"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * The current time as an external store: `null` during SSR and hydration (so server and client
 * markup match under Cache Components), then a client timestamp refreshed every `interval` ms.
 * Replaces the `useEffect(() => setNow(Date.now()))` pattern.
 */
const latest = new Map<number, number>();
const read = (interval: number) => {
  if (!latest.has(interval)) latest.set(interval, Date.now());
  return latest.get(interval)!;
};

export function useNow(interval = 60_000): number | null {
  const subscribe = useCallback(
    (notify: () => void) => {
      const t = setInterval(() => {
        latest.set(interval, Date.now());
        notify();
      }, interval);
      return () => clearInterval(t);
    },
    [interval],
  );
  return useSyncExternalStore(subscribe, () => read(interval), () => null);
}

/** A media query as an external store (false on the server). */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (notify: () => void) => {
      const m = window.matchMedia(query);
      m.addEventListener("change", notify);
      return () => m.removeEventListener("change", notify);
    },
    [query],
  );
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false);
}
