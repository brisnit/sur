import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Photo } from "@/components/media/Photo";
import { OpenNow } from "@/components/places/OpenNow";
import { locations } from "@/content/places";

export const metadata: Metadata = { title: "Cafés", description: "Sur Coffee cafés in San Clemente, Laguna Beach, Huntington Beach and Ocean Beach." };

export default function LocationsPage() {
  return (
    <div className="container-x pb-20 pt-10">
      <p className="label text-accent-text">Cafés</p>
      <h1 className="display display-xl mt-2 leading-[0.8]">Five doors on the coast.</h1>
      <p className="lede mt-4 max-w-xl">From San Clemente to Ocean Beach. Order ahead, or come sit for a while.</p>
      <ul className="mt-10 grid gap-x-6 gap-y-12 md:grid-cols-2">
        {locations.map((l, i) => (
          <li key={l.slug} className={i === 0 ? "md:col-span-2" : ""}>
            <Link href={`/locations/${l.slug}`} className="group block">
              <Photo id={l.image} alt="" className={`rounded-sm ${i === 0 ? "aspect-[21/9]" : "aspect-[4/3]"}`} imgClassName="img-zoom" sizes={i === 0 ? "100vw" : "50vw"} preload={i === 0} />
              <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="label text-muted">{l.kind === "partner" ? "Partner café" : l.region}</p>
                  <h2 className="display mt-1 text-5xl leading-none group-hover:underline">{l.shortName}</h2>
                  <p className="mt-1 text-muted">
                    {l.address}, {l.city}
                  </p>
                </div>
                <div className="text-right">
                  <OpenNow loc={l} />
                  <span className="label mt-2 flex items-center justify-end gap-1">
                    Details <ArrowRight className="h-4 w-4" />
                  </span>
                </div>
              </div>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-12 max-w-2xl text-xs text-muted">Addresses and hours checked against surcoffee.com on Dec 11, 2026. Laguna Beach was listed as both open and upcoming — confirm before visiting.</p>
    </div>
  );
}
