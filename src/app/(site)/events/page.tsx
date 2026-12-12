import type { Metadata } from "next";
import Link from "next/link";
import { Photo } from "@/components/media/Photo";
import { EventsBrowser } from "@/components/events/EventsBrowser";
import { events } from "@/content/events";
import { fmtDate } from "@/lib/format";

export const metadata: Metadata = { title: "Events", description: "Paddle outs, film nights, cuppings, cleanups and skate jams at Sur cafés." };

export default function EventsPage() {
  const past = events.filter((e) => e.recap);
  return (
    <>
      <header className="container-x pb-8 pt-10 md:pt-14">
        <p className="label text-accent-text">Events · Show up</p>
        <h1 className="display display-xl mt-2 leading-[0.8]">
          Come for coffee.
          <br />
          Stay for the session.
        </h1>
        <p className="lede mt-4 max-w-xl">Community paddle outs, film premieres, cuppings and cleanups. RSVP, collect a passport stamp, meet the crew.</p>
        <p className="mt-3 text-xs text-muted">Demonstration events — not real scheduled happenings.</p>
      </header>
      <EventsBrowser />
      {past.length > 0 && (
        <section className="theme-ink py-14" aria-labelledby="recaps">
          <div className="container-x">
            <h2 id="recaps" className="label-lg mb-6">
              Recaps
            </h2>
            <div className="grid gap-6 md:grid-cols-2">
              {past.map((e) => (
                <Link key={e.slug} href={`/events/${e.slug}`} className="group grid grid-cols-[1fr_1.2fr] gap-5">
                  <Photo id={e.recap!.images[0]} alt="" className="aspect-[4/3] rounded-sm" imgClassName="img-zoom" sizes="300px" />
                  <span>
                    <span className="label text-sunrise">{fmtDate(e.start, { month: "short", day: "numeric", year: "numeric" })}</span>
                    <span className="display mt-1 block text-3xl leading-none group-hover:underline">{e.title}</span>
                    <span className="mt-2 block text-sm text-paper/75">{e.recap!.summary}</span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
