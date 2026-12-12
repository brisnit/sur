import type { CafeLocation } from "./types";

const TZ = "America/Los_Angeles";

/** Fractional hour of day in café local time. */
export function localHour(t: number = Date.now()) {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: TZ, hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(new Date(t));
  const h = Number(parts.find((p) => p.type === "hour")?.value ?? 0);
  const m = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
  return h + m / 60;
}

export function openStatus(loc: CafeLocation, t: number = Date.now()) {
  const h = localHour(t);
  const [o, c] = loc.open;
  const fmt = (x: number) => `${((x + 11) % 12) + 1}${x < 12 ? " AM" : " PM"}`;
  if (h >= o && h < c) {
    const closingSoon = c - h <= 0.75;
    return { open: true, closingSoon, label: closingSoon ? `Closing soon · ${fmt(c)}` : `Open until ${fmt(c)}` };
  }
  return { open: false, closingSoon: false, label: `Closed · Opens ${fmt(o)}` };
}

/** Pickup slots in 15-minute steps from now (plus prep time) until close, for today. */
export function pickupSlots(loc: CafeLocation, t: number = Date.now(), max = 24) {
  const h = localHour(t);
  const [o, c] = loc.open;
  const start = Math.max(h + loc.pickupMinutes / 60 + 0.25, o + 0.25);
  const slots: { value: string; label: string }[] = [];
  for (let x = Math.ceil(start * 4) / 4; x <= c - 0.25 && slots.length < max; x += 0.25) {
    const hh = Math.floor(x);
    const mm = Math.round((x - hh) * 60);
    const label = `${((hh + 11) % 12) + 1}:${String(mm).padStart(2, "0")} ${hh < 12 ? "AM" : "PM"}`;
    slots.push({ value: `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`, label });
  }
  return slots;
}
