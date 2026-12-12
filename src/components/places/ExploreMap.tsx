"use client";

import { Coffee, LocateFixed, MapPin, Navigation, TreePine } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ConditionsCard } from "@/components/conditions/ConditionsCard";
import { Photo } from "@/components/media/Photo";
import { destinations, locations, surfRegions } from "@/content/places";
import { OpenNow } from "./OpenNow";

// Map frame (degrees). Linear projection is accurate enough at this scale for a stylized map.
const BOUNDS = { minLng: -118.12, maxLng: -117.05, minLat: 32.62, maxLat: 33.75 };
const W = 1000;
const H = 1060;
const px = (lng: number) => ((lng - BOUNDS.minLng) / (BOUNDS.maxLng - BOUNDS.minLng)) * W;
const py = (lat: number) => ((BOUNDS.maxLat - lat) / (BOUNDS.maxLat - BOUNDS.minLat)) * H;

/** Approximate public coastline, Huntington Beach → Point Loma. Towns only; no surf spots. */
const COAST: [number, number][] = [
  [33.75, -118.08], [33.7, -118.05], [33.655, -118.0], [33.62, -117.93], [33.6, -117.88], [33.585, -117.86], [33.54, -117.79], [33.5, -117.75], [33.46, -117.7], [33.43, -117.63], [33.39, -117.59], [33.33, -117.5], [33.25, -117.43], [33.19, -117.38], [33.15, -117.35], [33.04, -117.295], [32.96, -117.27], [32.87, -117.255], [32.85, -117.275], [32.8, -117.255], [32.77, -117.25], [32.75, -117.255], [32.72, -117.255], [32.67, -117.245], [32.62, -117.24],
];
const TOWNS: { name: string; lat: number; lng: number }[] = [
  { name: "Newport", lat: 33.61, lng: -117.9 },
  { name: "Dana Point", lat: 33.47, lng: -117.69 },
  { name: "Oceanside", lat: 33.2, lng: -117.37 },
  { name: "Encinitas", lat: 33.04, lng: -117.28 },
  { name: "La Jolla", lat: 32.84, lng: -117.26 },
];

type Item = { id: string; type: "cafe" | "place"; name: string; lat: number; lng: number; region?: string };

const haversine = (a: { lat: number; lng: number }, b: { lat: number; lng: number }) => {
  const R = 3958.8;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};

const nearestRegion = (lat: number, lng: number) => surfRegions.reduce((best, r) => (haversine({ lat, lng }, r) < haversine({ lat, lng }, best) ? r : best)).slug;

export function ExploreMap() {
  const [filter, setFilter] = useState<"all" | "cafe" | "place">("all");
  const [sel, setSel] = useState<string>("cafe:san-clemente");
  const [me, setMe] = useState<{ lat: number; lng: number } | null>(null);
  const [geoMsg, setGeoMsg] = useState<string | null>(null);
  const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;

  const items: Item[] = useMemo(
    () => [
      ...locations.map((l) => ({ id: `cafe:${l.slug}`, type: "cafe" as const, name: l.shortName, lat: l.lat, lng: l.lng, region: l.surfRegion })),
      ...destinations.map((d) => ({ id: `place:${d.slug}`, type: "place" as const, name: d.name, lat: d.lat, lng: d.lng, region: nearestRegion(d.lat, d.lng) })),
    ],
    [],
  );
  const visible = items.filter((i) => filter === "all" || i.type === filter);
  // Spread pins that would overlap so every one stays a full-size touch target (WCAG 2.5.8).
  // The map is stylized and labelled "not to scale", so nudging a pin a few percent is honest.
  const placed = useMemo(() => {
    const out: { id: string; x: number; y: number }[] = [];
    for (const i of visible) {
      const x = (px(i.lng) / W) * 100;
      let y = (py(i.lat) / H) * 100;
      while (out.some((o) => Math.abs(o.x - x) < 10 && Math.abs(o.y - y) < 9)) y += 9;
      out.push({ id: i.id, x, y: Math.min(y, 96) });
    }
    return new Map(out.map((o) => [o.id, o]));
  }, [visible]);
  const sorted = me ? [...visible].sort((a, b) => haversine(me, a) - haversine(me, b)) : visible;
  const current = items.find((i) => i.id === sel) ?? items[0];
  const cafe = current.type === "cafe" ? locations.find((l) => `cafe:${l.slug}` === current.id) : undefined;
  const place = current.type === "place" ? destinations.find((d) => `place:${d.slug}` === current.id) : undefined;

  const locate = () => {
    if (!("geolocation" in navigator)) return setGeoMsg("Location isn't available in this browser.");
    setGeoMsg("Finding you…");
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setMe({ lat: p.coords.latitude, lng: p.coords.longitude });
        setGeoMsg("Sorted by distance. Your location stays on this device.");
      },
      () => setGeoMsg("We couldn't get your location. The list is still here."),
      { maximumAge: 600_000, timeout: 8000 },
    );
  };

  const coastPath = COAST.map(([lat, lng], i) => `${i ? "L" : "M"}${px(lng).toFixed(1)} ${py(lat).toFixed(1)}`).join(" ");
  const land = `${coastPath} L${W} ${H} L${W} 0 Z`;
  const mapbox = token
    ? `https://api.mapbox.com/styles/v1/mapbox/outdoors-v12/static/[${BOUNDS.minLng},${BOUNDS.minLat},${BOUNDS.maxLng},${BOUNDS.maxLat}]/600x636@2x?access_token=${token}&attribution=false&logo=false`
    : null;

  return (
    <div className="container-x grid gap-8 pb-16 lg:grid-cols-[1.15fr_1fr]">
      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-2" role="radiogroup" aria-label="Show">
            {(
              [
                ["all", "Everything"],
                ["cafe", "Cafés"],
                ["place", "Beaches & parks"],
              ] as const
            ).map(([k, label]) => (
              <button key={k} type="button" role="radio" aria-checked={filter === k} className="chip aria-checked:border-ink aria-checked:bg-ink aria-checked:text-paper" onClick={() => setFilter(k)}>
                {label}
              </button>
            ))}
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={locate}>
            <LocateFixed className="h-4 w-4" /> Near me
          </button>
        </div>
        <div className="relative overflow-hidden rounded-sm border border-line-strong bg-[#cfe0dc]" style={{ aspectRatio: `${W} / ${H}` }}>
          {mapbox ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={mapbox} alt="" className="absolute inset-0 h-full w-full object-cover" />
          ) : (
            <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden>
              <defs>
                <pattern id="contour" width="22" height="22" patternUnits="userSpaceOnUse">
                  <path d="M0 11 Q 5.5 6 11 11 T 22 11" fill="none" stroke="#a9cbbf" strokeWidth="1" opacity="0.6" />
                </pattern>
              </defs>
              <rect width={W} height={H} fill="url(#contour)" />
              <path d={land} fill="#efe7d6" />
              <path d={coastPath} fill="none" stroke="#15110d" strokeWidth="2.5" />
              {TOWNS.map((t) => (
                <text key={t.name} x={px(t.lng) + 14} y={py(t.lat) + 4} className="fill-[#15110d]/50" style={{ font: "500 15px var(--font-plex), monospace", letterSpacing: "0.12em" }}>
                  {t.name.toUpperCase()}
                </text>
              ))}
              <text x={110} y={760} style={{ font: "italic 44px var(--font-instrument), serif" }} fill="#1f4d6e" opacity="0.55">
                Pacific Ocean
              </text>
            </svg>
          )}
          {visible.map((i) => {
            const on = i.id === current.id;
            return (
              <button
                key={i.id}
                type="button"
                onClick={() => setSel(i.id)}
                aria-pressed={on}
                aria-label={`${i.name}${i.type === "cafe" ? ", Sur café" : ""}`}
                className={`group absolute -translate-x-1/2 -translate-y-full transition-transform ${on ? "z-10 scale-110" : "hover:scale-110"}`}
                style={{ left: `${placed.get(i.id)!.x}%`, top: `${placed.get(i.id)!.y}%` }}
              >
                <span className={`flex items-center gap-1.5 whitespace-nowrap rounded-full p-1 shadow-md ${on ? "pr-2.5" : ""} ${on ? "bg-ink text-paper" : i.type === "cafe" ? "bg-sunrise text-espresso" : "bg-paper text-ink"}`}>
                  <span className={`grid h-6 w-6 place-items-center rounded-full ${i.type === "cafe" ? "bg-espresso text-paper" : "bg-kelp text-paper"}`}>{i.type === "cafe" ? <Coffee className="h-3.5 w-3.5" /> : <TreePine className="h-3.5 w-3.5" />}</span>
                  <span className={`label text-[10px] ${on ? "" : "sr-only"}`}>{i.name}</span>
                </span>
                <span className={`mx-auto block h-2 w-0.5 ${on ? "bg-ink" : "bg-espresso/60"}`} />
              </button>
            );
          })}
          <p className="label absolute bottom-2 right-3 text-[9px] text-ink/60">{mapbox ? "© Mapbox © OpenStreetMap" : "Stylized map · not to scale for navigation"}</p>
        </div>
        {geoMsg && (
          <p className="mt-2 text-sm text-muted" role="status">
            {geoMsg}
          </p>
        )}
      </div>

      <div className="space-y-6">
        <article className="overflow-hidden rounded-sm border border-line-strong bg-paper" aria-live="polite">
          <Photo id={(cafe?.image ?? place?.image)!} alt="" className="aspect-[16/9]" sizes="(min-width:1024px) 40vw, 100vw" />
          <div className="p-5">
            <p className="label text-muted">{cafe ? (cafe.kind === "partner" ? "Partner café" : "Sur café") : place?.kind}</p>
            <h2 className="display mt-1 text-4xl leading-none">{cafe?.shortName ?? place?.name}</h2>
            {cafe && (
              <>
                <p className="mt-1 text-muted">
                  {cafe.address}, {cafe.city}
                </p>
                <OpenNow loc={cafe} className="mt-2" />
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link href={`/order?location=${cafe.slug}`} className="btn btn-primary btn-sm">
                    <Coffee className="h-4 w-4" /> Order here
                  </Link>
                  <Link href={`/locations/${cafe.slug}`} className="btn btn-ghost btn-sm">
                    Café details
                  </Link>
                  <a href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${cafe.address}, ${cafe.city}`)}`} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">
                    <Navigation className="h-4 w-4" /> Directions
                  </a>
                </div>
              </>
            )}
            {place && (
              <>
                <p className="mt-2">{place.note}</p>
                <p className="mt-3 text-xs text-muted">We only map public beaches, piers and parks. Specific surf breaks and local spots are never pinned.</p>
              </>
            )}
          </div>
        </article>
        {current.region && <ConditionsCard region={current.region} variant="compact" />}
      </div>

      <section className="lg:col-span-2" aria-labelledby="list-h">
        <h2 id="list-h" className="label-lg mb-3">
          {me ? "Closest to you" : "All places"}
        </h2>
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {sorted.map((i) => (
            <li key={i.id}>
              <button type="button" onClick={() => setSel(i.id)} aria-pressed={i.id === current.id} className={`flex w-full items-center gap-3 rounded-sm border p-3 text-left ${i.id === current.id ? "border-ink bg-ink/5" : "border-line hover:border-line-strong"}`}>
                {i.type === "cafe" ? <Coffee className="h-5 w-5 shrink-0 text-accent-text" aria-hidden /> : <MapPin className="h-5 w-5 shrink-0 text-kelp" aria-hidden />}
                <span className="flex-1 font-medium">{i.name}</span>
                {me && <span className="label text-muted">{haversine(me, i).toFixed(1)} mi</span>}
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
