import type { Metadata } from "next";
import Link from "next/link";
import { Photo } from "@/components/media/Photo";
import { sports } from "@/content/places";
import { films } from "@/content/watch";

export const metadata: Metadata = { title: "Sports", description: "Surf, skate, BMX, moto, snow, mountain bike, travel and coffee culture." };

export default function SportsPage() {
  return (
    <div className="container-x pb-20 pt-10">
      <h1 className="display display-xl leading-[0.8]">What gets you outside?</h1>
      <ul className="mt-10 border-t border-line-strong">
        {sports.map((s, i) => (
          <li key={s.slug}>
            <Link href={`/sports/${s.slug}`} className="group grid grid-cols-[3rem_1fr_auto] items-center gap-4 border-b rule py-4 md:grid-cols-[5rem_1fr_220px_auto] md:py-6">
              <span className="numeral text-3xl text-muted md:text-5xl">{String(i + 1).padStart(2, "0")}</span>
              <span>
                <span className="display block text-[clamp(2.5rem,7vw,6rem)] leading-[0.85] transition-colors group-hover:text-accent-text">{s.name}</span>
                <span className="mt-1 block text-muted">{s.tagline}</span>
              </span>
              <Photo id={s.image} alt="" className="hidden aspect-[3/2] md:block" imgClassName="img-zoom" sizes="220px" />
              <span className="label text-muted">{films.filter((f) => f.sport === s.slug).length} films</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
