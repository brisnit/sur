import { surfRegions } from "@/content/places";

export type Conditions = {
  region: string;
  regionName: string;
  waveFt: [number, number];
  periodS: number;
  swellDir: string;
  wind: string;
  windMph: number;
  waterF: number;
  airF: number;
  tide: { label: string; points: { t: string; ft: number }[] };
  sunrise: string;
  sunset: string;
  rating: "Flat" | "Poor" | "Fair" | "Good" | "Epic";
  source: "sample" | "open-meteo";
  attribution: string;
  observedAt: string;
};

const SAMPLE: Record<string, Omit<Conditions, "region" | "regionName" | "source" | "attribution" | "observedAt">> = {
  "san-clemente": { waveFt: [3, 4], periodS: 13, swellDir: "WNW", wind: "Light offshore", windMph: 4, waterF: 64, airF: 58, rating: "Good", sunrise: "6:18 AM", sunset: "4:44 PM", tide: { label: "Rising to 4.9 ft at 9:12 AM", points: sampleTide(0) } },
  "laguna-beach": { waveFt: [2, 3], periodS: 13, swellDir: "WNW", wind: "Glassy", windMph: 2, waterF: 63, airF: 57, rating: "Fair", sunrise: "6:19 AM", sunset: "4:44 PM", tide: { label: "Rising to 4.9 ft at 9:10 AM", points: sampleTide(0.1) } },
  "huntington-beach": { waveFt: [3, 5], periodS: 14, swellDir: "W", wind: "Light offshore", windMph: 5, waterF: 62, airF: 56, rating: "Good", sunrise: "6:21 AM", sunset: "4:45 PM", tide: { label: "Rising to 5.0 ft at 9:18 AM", points: sampleTide(0.2) } },
  "ocean-beach": { waveFt: [2, 4], periodS: 12, swellDir: "WNW", wind: "Light onshore", windMph: 7, waterF: 63, airF: 59, rating: "Fair", sunrise: "6:24 AM", sunset: "4:47 PM", tide: { label: "Rising to 4.7 ft at 9:01 AM", points: sampleTide(-0.1) } },
};

function sampleTide(offset: number) {
  return Array.from({ length: 13 }, (_, i) => ({ t: `${(i * 2) % 24}:00`, ft: Math.round((2.6 + 2.2 * Math.sin((i / 12) * Math.PI * 2 - 1.2 + offset)) * 10) / 10 }));
}

/** Clearly labelled sample conditions. Never presented as live. */
export function sampleConditions(region: string): Conditions {
  const r = surfRegions.find((x) => x.slug === region) ?? surfRegions[0];
  const s = SAMPLE[r.slug] ?? SAMPLE["san-clemente"];
  return { ...s, region: r.slug, regionName: r.name, source: "sample", attribution: "Sample conditions for demonstration — not a forecast", observedAt: "2026-12-11T14:00:00Z" };
}

const compass = (deg: number) => ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"][Math.round(deg / 22.5) % 16];
const mToFt = (m: number) => m * 3.28084;
const cToF = (c: number) => (c * 9) / 5 + 32;

/**
 * Live adapter: Open-Meteo Marine + Forecast APIs (free, no key; https://open-meteo.com — CC BY 4.0 data).
 * Enabled with CONDITIONS_PROVIDER=open-meteo. Tide is not provided by Open-Meteo; plug a NOAA
 * CO-OPS adapter in via TIDE_PROVIDER for production.
 */
export async function liveConditions(region: string): Promise<Conditions> {
  const r = surfRegions.find((x) => x.slug === region) ?? surfRegions[0];
  const q = `latitude=${r.lat}&longitude=${r.lng}&timezone=America%2FLos_Angeles`;
  const [marine, wx] = await Promise.all([
    fetch(`https://marine-api.open-meteo.com/v1/marine?${q}&current=wave_height,wave_period,wave_direction,sea_surface_temperature`, { signal: AbortSignal.timeout(6000) }).then((res) => {
      if (!res.ok) throw new Error(`marine ${res.status}`);
      return res.json();
    }),
    fetch(`https://api.open-meteo.com/v1/forecast?${q}&current=temperature_2m,wind_speed_10m,wind_direction_10m&daily=sunrise,sunset&forecast_days=1&wind_speed_unit=mph`, { signal: AbortSignal.timeout(6000) }).then((res) => {
      if (!res.ok) throw new Error(`forecast ${res.status}`);
      return res.json();
    }),
  ]);
  const hFt = mToFt(marine.current.wave_height ?? 0);
  const windDir: number = wx.current.wind_direction_10m;
  // Offshore for a west-facing SoCal coast ≈ wind from the NE–E quadrant.
  const offshore = windDir >= 20 && windDir <= 120;
  const windMph = Math.round(wx.current.wind_speed_10m);
  const fmt = (iso: string) => new Date(iso + ":00-08:00").toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: "America/Los_Angeles" });
  const rating: Conditions["rating"] = hFt < 1 ? "Flat" : windMph > 15 && !offshore ? "Poor" : hFt >= 3 && (offshore || windMph < 6) ? "Good" : "Fair";
  return {
    region: r.slug,
    regionName: r.name,
    waveFt: [Math.max(0, Math.floor(hFt)), Math.max(1, Math.ceil(hFt + 0.5))],
    periodS: Math.round(marine.current.wave_period ?? 0),
    swellDir: compass(marine.current.wave_direction ?? 270),
    wind: windMph < 3 ? "Glassy" : `${windMph < 10 ? "Light" : "Moderate"} ${offshore ? "offshore" : "onshore"}`,
    windMph,
    waterF: Math.round(cToF(marine.current.sea_surface_temperature ?? 16)),
    airF: Math.round(cToF(wx.current.temperature_2m)),
    tide: { label: "Tide provider not configured", points: [] },
    sunrise: fmt(wx.daily.sunrise[0]),
    sunset: fmt(wx.daily.sunset[0]),
    rating,
    source: "open-meteo",
    attribution: "Weather & marine data by Open-Meteo.com (CC BY 4.0)",
    observedAt: new Date().toISOString(),
  };
}
