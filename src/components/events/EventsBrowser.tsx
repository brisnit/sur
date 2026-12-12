"use client";

import { CalendarDays, List } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { EventRow } from "@/components/cards";
import { events } from "@/content/events";
import { locations } from "@/content/places";
import { fmtDate } from "@/lib/format";
import { useDemo, useHydrated } from "@/lib/store";

const TZ = "America/Los_Angeles";
const ymd = (iso: string) => new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(iso));

export function EventsBrowser() {
  const s = useDemo();
  const hydrated = useHydrated();
  const [view, setView] = useState<"list" | "calendar">("list");
  const [cafe, setCafe] = useState<string | null>(null);
  const [kind, setKind] = useState<string | null>(null);
  const upcoming = useMemo(() => events.filter((e) => !e.recap).sort((a, b) => a.start.localeCompare(b.start)), []);
  const kinds = [...new Set(upcoming.map((e) => e.kind))];
  const list = upcoming.filter((e) => (!cafe || e.location === cafe) && (!kind || e.kind === kind));
  const mine = new Set(hydrated ? s.registrations.map((r) => r.eventSlug) : []);

  const months = useMemo(() => {
    const keys = [...new Set(list.map((e) => ymd(e.start).slice(0, 7)))].sort();
    return keys.length ? keys : [ymd(upcoming[0]?.start ?? "2026-12-11T12:00:00Z").slice(0, 7)];
  }, [list, upcoming]);

  return (
    <section className="container-x pb-12" aria-label="Upcoming events">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line-strong pb-4">
        <div className="scrollbar-none -mx-1 flex gap-2 overflow-x-auto px-1">
          <button type="button" className="chip" aria-pressed={!cafe} onClick={() => setCafe(null)}>
            All cafés
          </button>
          {locations.map((l) => (
            <button key={l.slug} type="button" className="chip whitespace-nowrap" aria-pressed={cafe === l.slug} onClick={() => setCafe(cafe === l.slug ? null : l.slug)}>
              {l.shortName}
            </button>
          ))}
        </div>
        <div className="inline-grid grid-cols-2 rounded-full border border-line-strong p-1" role="radiogroup" aria-label="View">
          <button type="button" role="radio" aria-checked={view === "list"} onClick={() => setView("list")} className={`label flex items-center gap-1.5 rounded-full px-3 py-1.5 ${view === "list" ? "bg-ink text-paper" : ""}`}>
            <List className="h-4 w-4" aria-hidden /> List
          </button>
          <button type="button" role="radio" aria-checked={view === "calendar"} onClick={() => setView("calendar")} className={`label flex items-center gap-1.5 rounded-full px-3 py-1.5 ${view === "calendar" ? "bg-ink text-paper" : ""}`}>
            <CalendarDays className="h-4 w-4" aria-hidden /> Calendar
          </button>
        </div>
      </div>
      <div className="scrollbar-none mt-3 flex gap-2 overflow-x-auto">
        {kinds.map((k) => (
          <button key={k} type="button" className="chip whitespace-nowrap" aria-pressed={kind === k} onClick={() => setKind(kind === k ? null : k)}>
            {k}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <p className="py-12 text-muted">Nothing matches those filters yet. Try another café.</p>
      ) : view === "list" ? (
        <div className="mt-4">
          {list.map((e) => (
            <div key={e.slug} className="relative">
              <EventRow event={e} />
              {mine.has(e.slug) && <span className="label absolute right-0 top-2 rounded-full bg-kelp px-2 py-0.5 text-[10px] text-paper">Your RSVP</span>}
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-6 grid gap-10 lg:grid-cols-2">
          {months.map((m) => (
            <Month key={m} month={m} items={list} mine={mine} />
          ))}
        </div>
      )}
    </section>
  );
}

function Month({ month, items, mine }: { month: string; items: typeof events; mine: Set<string> }) {
  const [y, mo] = month.split("-").map(Number);
  const first = new Date(Date.UTC(y, mo - 1, 1));
  const days = new Date(Date.UTC(y, mo, 0)).getUTCDate();
  const lead = first.getUTCDay();
  const byDay = new Map<number, typeof events>();
  for (const e of items) {
    const d = ymd(e.start);
    if (d.slice(0, 7) !== month) continue;
    const n = Number(d.slice(8, 10));
    byDay.set(n, [...(byDay.get(n) ?? []), e]);
  }
  return (
    <div>
      <h3 className="display text-4xl">{fmtDate(first.toISOString(), { month: "long", year: "numeric", timeZone: "UTC" })}</h3>
      <div className="mt-3 grid grid-cols-7 gap-px overflow-hidden rounded-sm border border-line bg-line text-sm" role="grid" aria-label={`${month} calendar`}>
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
          <div key={d} className="label bg-[var(--bg)] py-2 text-center text-[10px] text-muted" role="columnheader">
            {d}
          </div>
        ))}
        {Array.from({ length: lead }, (_, i) => (
          <div key={`l${i}`} className="min-h-20 bg-[var(--bg)]" aria-hidden />
        ))}
        {Array.from({ length: days }, (_, i) => {
          const n = i + 1;
          const evs = byDay.get(n) ?? [];
          return (
            <div key={n} className={`min-h-20 p-1.5 ${evs.length ? "bg-paper" : "bg-[var(--bg)]"}`} role="gridcell">
              <span className={`numeral text-lg ${evs.length ? "" : "text-muted"}`}>{n}</span>
              {evs.map((e) => (
                <Link key={e.slug} href={`/events/${e.slug}`} className={`mt-1 block truncate rounded-sm px-1 py-0.5 text-[11px] leading-tight hover:underline ${mine.has(e.slug) ? "bg-kelp text-paper" : "bg-sunrise/25"}`} title={e.title}>
                  {e.title}
                </Link>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}
