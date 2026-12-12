"use client";

import { BellRing, CalendarPlus, Check, Navigation, QrCode, Users } from "lucide-react";
import { motion } from "motion/react";
import { eventIcs, googleCalendarUrl } from "@/lib/ics";
import { actions, useDemo, useHydrated } from "@/lib/store";
import type { SurEvent } from "@/lib/types";

export function EventActions({ event }: { event: SurEvent }) {
  const s = useDemo();
  const hydrated = useHydrated();
  const reg = hydrated ? s.registrations.find((r) => r.eventSlug === event.slug) : undefined;
  const going = reg?.status === "registered";
  // Count the viewer in the displayed numbers so the bar reacts to an RSVP.
  const count = Math.min(event.capacity, event.registered + (going ? 1 : 0));
  const full = event.registered >= event.capacity;
  const closed = hydrated && s.ops.rsvpClosed.includes(event.slug);
  const past = Boolean(event.recap);
  const pct = (count / event.capacity) * 100;
  const maps = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(event.address)}`;

  const downloadIcs = () => {
    const blob = new Blob([eventIcs(event, window.location.origin)], { type: "text/calendar" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${event.slug}.ics`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="rounded-sm border border-line-strong bg-paper p-5">
      <div className="flex items-baseline justify-between">
        <p className="label flex items-center gap-1.5">
          <Users className="h-4 w-4" aria-hidden /> {past ? `${event.registered} came` : `${count} of ${event.capacity} going`}
        </p>
        <p className="label text-muted">{event.price}</p>
      </div>
      {!past && (
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink/10" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100} aria-label="Capacity">
          <motion.div className={`h-full rounded-full ${full ? "bg-rust" : "bg-kelp"}`} initial={false} animate={{ width: `${pct}%` }} />
        </div>
      )}

      {past ? (
        <p className="mt-4 text-sm text-muted">This one&apos;s done. See the recap below.</p>
      ) : !reg && closed ? (
        <p className="mt-5 rounded-sm bg-ink/5 p-3 text-sm font-medium" role="status">
          RSVPs are closed for this one. Walk-ins welcome if there&apos;s room.
        </p>
      ) : !reg ? (
        <>
          <button type="button" className="btn btn-primary mt-5 w-full" onClick={() => actions.register(event.slug)}>
            {full ? "Join the waitlist" : event.price === "Free" ? "RSVP — it's free" : "RSVP"}
          </button>
          {full && <p className="mt-2 text-sm text-muted">It&apos;s full. We&apos;ll notify you in order if a spot opens.</p>}
        </>
      ) : (
        <div className="mt-5 space-y-3">
          <p className={`flex items-center gap-2 rounded-sm p-3 font-semibold ${reg.status === "waitlist" ? "bg-lowers/30" : "bg-kelp text-paper"}`} role="status">
            <Check className="h-5 w-5" aria-hidden />
            {reg.checkedIn ? "Checked in — stamp collected" : reg.status === "waitlist" ? "You're on the waitlist" : "You're going"}
          </p>
          {going && !reg.checkedIn && (
            <button type="button" className="btn btn-ink w-full" onClick={() => actions.checkIn(event.slug)}>
              <QrCode className="h-4 w-4" /> Check in (demo)
            </button>
          )}
          {!reg.checkedIn && (
            <button type="button" className="btn btn-ghost w-full" onClick={() => actions.cancelRegistration(event.slug)}>
              {reg.status === "waitlist" ? "Leave waitlist" : "Can't make it"}
            </button>
          )}
          {going && (
            <p className="flex items-center gap-2 text-sm text-muted">
              <BellRing className="h-4 w-4" aria-hidden />
              {s.profile.notificationPrefs.events ? "We'll remind you the evening before." : "Event reminders are off in your settings."}
            </p>
          )}
        </div>
      )}

      {!past && (
        <div className="mt-5 grid grid-cols-2 gap-2 border-t rule pt-4">
          <button type="button" className="btn btn-ghost btn-sm" onClick={downloadIcs}>
            <CalendarPlus className="h-4 w-4" /> .ics
          </button>
          <a className="btn btn-ghost btn-sm" href={googleCalendarUrl(event)} target="_blank" rel="noopener noreferrer">
            <CalendarPlus className="h-4 w-4" /> Google
          </a>
          <a className="btn btn-ghost btn-sm col-span-2" href={maps} target="_blank" rel="noopener noreferrer">
            <Navigation className="h-4 w-4" /> Directions
          </a>
        </div>
      )}
      {!past && (
        <p className="mt-3 text-xs text-muted">
          +{event.points} Ritual Club points and a passport stamp when you check in (proposed). In production, check-in happens by scanning your Ritual Club card at the event.
        </p>
      )}
    </div>
  );
}
