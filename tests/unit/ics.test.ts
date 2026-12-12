import { describe, expect, it } from "vitest";
import { events } from "@/content/events";
import { eventIcs, fold, googleCalendarUrl } from "@/lib/ics";
import { openStatus, pickupSlots } from "@/lib/hours";
import { locations } from "@/content/places";

describe("calendar export", () => {
  it("produces a valid VEVENT", () => {
    const ics = eventIcs(events[0]);
    expect(ics).toMatch(/^BEGIN:VCALENDAR/);
    expect(ics).toContain("BEGIN:VEVENT");
    expect(ics).toContain("END:VCALENDAR");
    expect(ics.split("\r\n").every((l) => new TextEncoder().encode(l).length <= 75)).toBe(true);
  });
  it("folds long lines losslessly", () => {
    const long = "DESCRIPTION:" + "Paddle out at dawn — ".repeat(10);
    const folded = fold(long);
    expect(folded.split("\r\n").length).toBeGreaterThan(1);
    expect(folded.replace(/\r\n /g, "")).toBe(long);
  });
  it("links to Google Calendar", () => {
    expect(googleCalendarUrl(events[0])).toMatch(/^https:\/\/calendar\.google\.com/);
  });
});

describe("café hours", () => {
  const loc = locations[0];
  // 2026-12-11 10:00 Pacific
  const morning = Date.parse("2026-12-11T18:00:00Z");
  const night = Date.parse("2026-12-12T06:00:00Z");
  it("knows when a café is open", () => {
    expect(openStatus(loc, morning).open).toBe(true);
    expect(openStatus(loc, night).open).toBe(false);
  });
  it("offers 15-minute pickup slots only while open", () => {
    const slots = pickupSlots(loc, morning);
    expect(slots.length).toBeGreaterThan(0);
    expect(slots.every((s) => /:(00|15|30|45)$/.test(s.value))).toBe(true);
  });
});
