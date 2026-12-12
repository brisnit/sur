import { Check, Coffee, Navigation } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { EventRow } from "@/components/cards";
import { ConditionsCard } from "@/components/conditions/ConditionsCard";
import { Photo } from "@/components/media/Photo";
import { LocalPosts } from "@/components/places/LocalPosts";
import { OpenNow } from "@/components/places/OpenNow";
import { Immersive } from "@/components/shell/AppShell";
import { DetailSkeleton } from "@/components/ui/PageSkeleton";
import { events } from "@/content/events";
import { locationBySlug, locations } from "@/content/places";

export function generateStaticParams() {
  return locations.map((l) => ({ slug: l.slug }));
}

export async function generateMetadata({ params }: PageProps<"/locations/[slug]">): Promise<Metadata> {
  const l = locationBySlug((await params).slug);
  return l ? { title: l.name, description: `${l.address}, ${l.city}. ${l.hours}.` } : {};
}

async function LocationBody({ params }: { params: PageProps<"/locations/[slug]">["params"] }) {
  const l = locationBySlug((await params).slug);
  if (!l) notFound();
  const evs = events.filter((e) => e.location === l.slug && !e.recap);
  const maps = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${l.address}, ${l.city}`)}`;
  return (
    <>
      <section className="relative flex min-h-[78svh] items-end overflow-hidden bg-espresso text-paper">
        <Photo id={l.image} alt="" className="absolute inset-0" preload sizes="100vw" />
        <div className="scrim-full absolute inset-0" />
        <div className="container-x relative pb-[calc(var(--tab-h)+2rem)] pt-40 lg:pb-14">
          <p className="label text-sunrise">{l.kind === "partner" ? "Partner café" : l.region}</p>
          <h1 className="display display-xl mt-2 leading-[0.8]">{l.shortName}</h1>
          <p className="mt-3 text-lg text-paper/85">
            {l.address}, {l.city}
          </p>
          <OpenNow loc={l} className="mt-3 text-paper" />
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={`/order?location=${l.slug}`} className="btn btn-primary">
              <Coffee className="h-4 w-4" /> Order from here
            </Link>
            <a href={maps} target="_blank" rel="noopener noreferrer" className="btn btn-light">
              <Navigation className="h-4 w-4" /> Directions
            </a>
          </div>
        </div>
      </section>
      <section className="container-x grid gap-10 py-12 lg:grid-cols-[1.2fr_1fr]">
        <div>
          {l.note && <p className="serif text-3xl leading-tight">{l.note}</p>}
          <dl className="mt-8 grid gap-6 sm:grid-cols-2">
            <div>
              <dt className="label text-muted">Hours</dt>
              <dd className="mt-1">{l.hours}</dd>
            </div>
            <div>
              <dt className="label text-muted">Pickup</dt>
              <dd className="mt-1">Ready in about {l.pickupMinutes} minutes{l.delivery ? " · demo delivery available" : ""}</dd>
            </div>
          </dl>
          <h2 className="label mt-8 text-muted">What&apos;s here</h2>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {l.amenities.map((a) => (
              <li key={a} className="flex items-center gap-2">
                <Check className="h-4 w-4 text-kelp" aria-hidden /> {a}
              </li>
            ))}
          </ul>
          <p className="mt-8 text-xs text-muted">
            Details checked on {l.verifiedAt} against <a href={l.pageUrl} target="_blank" rel="noopener noreferrer" className="underline">surcoffee.com</a>. Amenities and pickup times are demonstration values.
          </p>
        </div>
        <ConditionsCard region={l.surfRegion} />
      </section>
      {evs.length > 0 && (
        <section className="container-x py-10">
          <h2 className="label-lg mb-2">Happening here</h2>
          {evs.map((e) => (
            <EventRow key={e.slug} event={e} />
          ))}
        </section>
      )}
      <section className="theme-sand py-14">
        <div className="container-x">
          <h2 className="label-lg mb-6">Local sessions</h2>
          <LocalPosts cafe={l.slug} />
        </div>
      </section>
    </>
  );
}

export default function LocationPage({ params }: PageProps<"/locations/[slug]">) {
  return (
    <>
      <Immersive />
      <Suspense fallback={<DetailSkeleton />}>
        <LocationBody params={params} />
      </Suspense>
    </>
  );
}
