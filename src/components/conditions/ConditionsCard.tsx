"use client";

import { ArrowDown, Sunrise, Sunset, Waves, Wind, Thermometer } from "lucide-react";
import { useEffect, useState } from "react";
import type { Conditions } from "@/lib/conditions";
import { relative } from "@/lib/format";

export function useConditions(region: string) {
  const [result, setResult] = useState<{ region: string; data?: Conditions; error?: boolean } | null>(null);
  useEffect(() => {
    let alive = true;
    fetch(`/api/conditions?region=${encodeURIComponent(region)}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d: Conditions) => alive && setResult({ region, data: d }))
      .catch(() => alive && setResult({ region, error: true }));
    return () => {
      alive = false;
    };
  }, [region]);
  // Results for a previous region are ignored, so switching regions shows the loading state.
  const current = result?.region === region ? result : null;
  return { data: current?.data ?? null, error: Boolean(current?.error) };
}

export function SourceBadge({ c }: { c: Conditions }) {
  return (
    <p className="label flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] text-muted">
      <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 ${c.source === "sample" ? "bg-lowers/30 text-ink" : "bg-seafoam/40 text-ink"}`}>
        <span className={`h-1.5 w-1.5 rounded-full ${c.source === "sample" ? "bg-warn" : "bg-success"}`} aria-hidden />
        {c.source === "sample" ? "Sample data" : "Live"}
      </span>
      <span>{c.attribution}</span>
      {c.source !== "sample" && <span>· Updated {relative(c.observedAt)}</span>}
    </p>
  );
}

export function ConditionsCard({ region, variant = "full" }: { region: string; variant?: "full" | "compact" }) {
  const { data: c, error } = useConditions(region);
  if (error) return <p className="text-sm text-muted">Conditions are unavailable right now.</p>;
  if (!c)
    return (
      <div className="space-y-3" aria-busy="true" aria-label="Loading conditions">
        <div className="skeleton h-16 w-40" />
        <div className="skeleton h-4 w-56" />
      </div>
    );
  if (variant === "compact") {
    return (
      <div>
        <div className="flex items-end gap-4">
          <p className="numeral text-[4.5rem] leading-[0.8]">
            {c.waveFt[0]}–{c.waveFt[1]}
            <span className="ml-1 font-sans text-base font-semibold">ft</span>
          </p>
          <div className="pb-1 text-sm">
            <p className="font-semibold">{c.wind}</p>
            <p className="text-muted">
              Water {c.waterF}°F · {c.periodS}s {c.swellDir}
            </p>
          </div>
        </div>
        <div className="mt-3">
          <SourceBadge c={c} />
        </div>
      </div>
    );
  }
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label text-muted">{c.regionName}</p>
          <p className="numeral mt-2 text-[5.5rem] md:text-[7rem]">
            {c.waveFt[0]}–{c.waveFt[1]}
            <span className="ml-2 font-sans text-xl font-semibold">ft</span>
          </p>
        </div>
        <span className={`label rounded-full px-3 py-1.5 ${c.rating === "Good" || c.rating === "Epic" ? "bg-sunrise text-espresso" : "bg-ink/10"}`}>{c.rating}</span>
      </div>
      <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden bg-[var(--line)] sm:grid-cols-3">
        {[
          [Wind, "Wind", `${c.wind} · ${c.windMph} mph`],
          [Waves, "Swell", `${c.periodS}s ${c.swellDir}`],
          [Thermometer, "Water / Air", `${c.waterF}°F / ${c.airF}°F`],
          [Sunrise, "Sunrise", c.sunrise],
          [Sunset, "Sunset", c.sunset],
          [ArrowDown, "Tide", c.tide.label],
        ].map(([Icon, k, v]) => {
          const I = Icon as typeof Wind;
          return (
            <div key={k as string} className="bg-bg p-3">
              <dt className="label flex items-center gap-1.5 text-muted">
                <I className="h-3.5 w-3.5" aria-hidden /> {k as string}
              </dt>
              <dd className="mt-1 text-sm font-medium">{v as string}</dd>
            </div>
          );
        })}
      </dl>
      {c.tide.points.length > 0 && <TideChart points={c.tide.points} />}
      <div className="mt-4">
        <SourceBadge c={c} />
      </div>
    </div>
  );
}

function TideChart({ points }: { points: { t: string; ft: number }[] }) {
  const w = 320;
  const h = 70;
  const max = Math.max(...points.map((p) => p.ft)) + 0.5;
  const d = points.map((p, i) => `${i === 0 ? "M" : "L"}${(i / (points.length - 1)) * w},${h - (p.ft / max) * h}`).join(" ");
  return (
    <figure className="mt-5">
      <svg viewBox={`0 0 ${w} ${h + 16}`} className="h-24 w-full" role="img" aria-label={`Tide curve from ${points[0].ft} ft to ${points[points.length - 1].ft} ft (sample)`}>
        <path d={`${d} L${w},${h} L0,${h} Z`} fill="var(--sur-seafoam)" opacity="0.45" />
        <path d={d} fill="none" stroke="var(--sur-pacific)" strokeWidth="1.5" />
        {[0, 3, 6, 9, 12].map((i) => (
          <text key={i} x={(i / 12) * w} y={h + 13} fontSize="8" textAnchor={i === 0 ? "start" : i === 12 ? "end" : "middle"} fill="currentColor" opacity="0.6" fontFamily="var(--font-plex)">
            {points[i]?.t}
          </text>
        ))}
      </svg>
      <figcaption className="sr-only">Sample tide curve over 24 hours</figcaption>
    </figure>
  );
}
