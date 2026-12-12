"use client";

import { Check, MapPin } from "lucide-react";
import { Photo } from "@/components/media/Photo";
import { Sheet } from "@/components/ui/Sheet";
import { locations } from "@/content/places";
import { openStatus } from "@/lib/hours";
import { actions, useHydrated } from "@/lib/store";

export function LocationPicker({ open, onClose, current }: { open: boolean; onClose: () => void; current: string }) {
  const hydrated = useHydrated();
  return (
    <Sheet open={open} onClose={onClose} title="Choose a café">
      <ul className="space-y-2">
        {locations.map((l) => {
          const st = hydrated ? openStatus(l) : null;
          const active = l.slug === current;
          return (
            <li key={l.slug}>
              <button
                type="button"
                onClick={() => {
                  actions.setCafeLocation(l.slug);
                  onClose();
                }}
                aria-pressed={active}
                className={`flex w-full items-center gap-4 rounded-sm border p-3 text-left transition-colors ${active ? "border-ink bg-ink/5" : "border-line hover:border-line-strong"}`}
              >
                <Photo id={l.image} alt="" className="h-16 w-16 shrink-0 rounded-sm" sizes="64px" />
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{l.shortName}</span>
                  <span className="block truncate text-sm text-muted">{l.address}</span>
                  <span className="label mt-1 flex items-center gap-1.5">
                    {st && <span className={`h-1.5 w-1.5 rounded-full ${st.open ? "bg-kelp" : "bg-rust"}`} aria-hidden />}
                    {st ? st.label : l.hours}
                    {l.kind === "partner" && <span className="text-muted"> · Partner café</span>}
                  </span>
                </span>
                {active ? <Check className="h-5 w-5 shrink-0" aria-label="Selected" /> : <MapPin className="h-5 w-5 shrink-0 text-muted" aria-hidden />}
              </button>
            </li>
          );
        })}
      </ul>
      <p className="mt-4 text-xs text-muted">Addresses and hours were checked against surcoffee.com on Dec 11, 2026. Laguna Beach opening status is unconfirmed — call ahead.</p>
    </Sheet>
  );
}
