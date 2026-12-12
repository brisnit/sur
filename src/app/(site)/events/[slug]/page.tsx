import { CalendarDays, Clock, MapPin } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AthleteChip, EventRow, FilmCard } from "@/components/cards";
import { EventActions } from "@/components/events/EventActions";
import { Photo, photoCredit } from "@/components/media/Photo";
import { Immersive } from "@/components/shell/AppShell";
import { ShareButton } from "@/components/ui/Actions";
import { DetailSkeleton } from "@/components/ui/PageSkeleton";
import { eventBySlug, events } from "@/content/events";
import { locationBySlug } from "@/content/places";
import { videoBySlug } from "@/content/watch";
import { fmtDate, fmtTime } from "@/lib/format";

export function generateStaticParams() {
  return events.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: PageProps<"/events/[slug]">): Promise<Metadata> {
  const e = eventBySlug((await params).slug);
  return e ? { title: e.title, description: e.dek } : {};
}

async function EventBody({ params }: { params: PageProps<"/events/[slug]">["params"] }) {
  const e = eventBySlug((await params).slug);
  if (!e) notFound();
  const loc = locationBySlug(e.location);
  const films = e.films.map(videoBySlug).filter((v) => v !== undefined);
  const more = events.filter((x) => x.slug !== e.slug && !x.recap).slice(0, 3);
  return (
    <>
      <section className="relative flex min-h-[80svh] items-end overflow-hidden bg-espresso text-paper">
        <Photo id={e.image} alt="" className="absolute inset-0" preload sizes="100vw" />
        <div className="scrim-full absolute inset-0" />
        <div className="container-x relative grid w-full gap-6 pb-[calc(var(--tab-h)+2rem)] pt-40 md:grid-cols-[auto_1fr] md:items-end lg:pb-14">
          <div className="text-center md:pr-6">
            <p className="label text-sunrise">{fmtDate(e.start, { month: "short" }).toUpperCase()}</p>
            <p className="numeral text-[7rem] leading-[0.8]">{fmtDate(e.start, { day: "2-digit" })}</p>
          </div>
          <div>
            <p className="label text-sunrise">
              {e.kind}
              {e.recap && " · Recap"}
            </p>
            <h1 className="display display-xl mt-2 leading-[0.82]">{e.title}</h1>
            <p className="mt-3 max-w-2xl text-lg text-paper/85">{e.dek}</p>
          </div>
        </div>
      </section>
      <p className="container-x label py-2 text-right text-[10px] text-muted">Photo: {photoCredit(e.image)}</p>

      <section className="container-x grid gap-10 pb-14 pt-6 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <dl className="grid gap-4 border-y border-line-strong py-5 sm:grid-cols-3">
            <div className="relative pl-8">
              <dt className="label text-muted">
                <CalendarDays className="absolute left-0 top-0.5 h-5 w-5" aria-hidden />
                Date
              </dt>
                <dd>{fmtDate(e.start, { weekday: "long", month: "long", day: "numeric" })}</dd>
              </div>
            <div className="relative pl-8">
              <dt className="label text-muted">
                <Clock className="absolute left-0 top-0.5 h-5 w-5" aria-hidden />
                Time
              </dt>
                <dd>
                  {fmtTime(e.start)} – {fmtTime(e.end)}
                </dd>
              </div>
            <div className="relative pl-8">
              <dt className="label text-muted">
                <MapPin className="absolute left-0 top-0.5 h-5 w-5" aria-hidden />
                Where
              </dt>
                <dd>
                  {e.venue}
                  <span className="block text-sm text-muted">{e.address}</span>
                </dd>
              </div>
          </dl>
          <div className="mt-8 space-y-4 text-lg leading-relaxed">
            {e.description.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          {e.ageNote && <p className="mt-6 rounded-sm bg-seafoam/40 p-4 text-sm">{e.ageNote}</p>}
          {e.athletes.length > 0 && (
            <div className="mt-10">
              <p className="label mb-3">Who&apos;ll be there</p>
              <div className="flex flex-wrap gap-5">
                {e.athletes.map((a) => (
                  <AthleteChip key={a} slug={a} />
                ))}
              </div>
              <p className="mt-2 text-xs text-muted">Fictional demonstration athletes.</p>
            </div>
          )}
          {e.recap && (
            <div className="mt-12">
              <h2 className="display display-m">The recap</h2>
              <p className="mt-3 text-lg">{e.recap.summary}</p>
              <div className="mt-6 grid grid-cols-3 gap-2">
                {e.recap.images.map((im) => (
                  <Photo key={im} id={im} alt="" className="aspect-square rounded-sm" sizes="33vw" />
                ))}
              </div>
            </div>
          )}
        </div>
        <aside className="space-y-4 lg:sticky lg:top-[calc(var(--nav-h)+1.5rem)] lg:self-start">
          <EventActions event={e} />
          <div className="flex items-center justify-between rounded-sm border border-line p-4">
            {loc && (
              <Link href={`/locations/${loc.slug}`} className="text-sm hover:underline">
                Hosted by <strong>{loc.name}</strong>
              </Link>
            )}
            <ShareButton title={e.title} path={`/events/${e.slug}`} />
          </div>
        </aside>
      </section>

      {films.length > 0 && (
        <section className="theme-ink py-14">
          <div className="container-x">
            <h2 className="label-lg mb-6">Watch before you go</h2>
            <div className="grid gap-4 md:grid-cols-2">
              {films.map((f) => (
                <FilmCard key={f.slug} video={f} size="l" />
              ))}
            </div>
          </div>
        </section>
      )}
      {more.length > 0 && (
        <section className="container-x py-14">
          <h2 className="label-lg mb-2">More events</h2>
          {more.map((x) => (
            <EventRow key={x.slug} event={x} />
          ))}
        </section>
      )}
    </>
  );
}

export default function EventPage({ params }: PageProps<"/events/[slug]">) {
  return (
    <>
      <Immersive />
      <Suspense fallback={<DetailSkeleton />}>
        <EventBody params={params} />
      </Suspense>
    </>
  );
}
