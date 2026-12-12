import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Photo, photoCredit } from "@/components/media/Photo";
import { Immersive } from "@/components/shell/AppShell";
import { MaskReveal, Reveal } from "@/components/ui/Reveal";
import { locations } from "@/content/places";
import { integrationStatus } from "@/lib/integrations/status";

export const metadata: Metadata = { title: "About Sur", description: "Four friends, a trip to Oaxaca, and a coffee company built to do as much good as possible from farm to cup." };

export default function AboutPage() {
  return (
    <>
      <Immersive />
      <section className="relative flex min-h-[100svh] items-end overflow-hidden bg-espresso text-paper">
        <Photo id="coast-baja-panorama" alt="" className="absolute inset-0" preload sizes="100vw" />
        <div className="scrim-full absolute inset-0" />
        <div className="container-x relative pb-[calc(var(--tab-h)+3rem)] pt-40 lg:pb-20">
          <p className="label text-sunrise">About · Est. 2015</p>
          <h1 className="display mt-3 text-[clamp(3.6rem,12vw,11rem)] leading-[0.8]">
            South,
            <br />
            then home.
          </h1>
          <p className="lede mt-6 max-w-xl text-paper/85">In 2015 four friends from San Diego drove to Oaxaca to meet the people growing their coffee. They came back with a mission and started roasting.</p>
        </div>
      </section>
      <p className="container-x label py-2 text-right text-[10px] text-muted">Photo: {photoCredit("coast-baja-panorama")}</p>

      <section className="container-x grid gap-10 py-20 lg:grid-cols-2 lg:items-center">
        <Reveal>
          <p className="label text-accent-text">The mission</p>
          <p className="serif mt-4 text-[clamp(2.2rem,4.5vw,3.8rem)] leading-[1.02]">“Do as much good as possible, from farm to cup.”</p>
          <p className="mt-6 max-w-lg text-lg text-muted">That means paying attention to who grows the coffee, how it&apos;s roasted, and what happens in the cafés and communities on this end of the supply chain.</p>
        </Reveal>
        <MaskReveal className="aspect-[4/5]">
          <Photo id="coffee-producers" alt="Coffee producers sorting cherries" className="h-full w-full" sizes="(min-width:1024px) 50vw, 100vw" />
        </MaskReveal>
      </section>

      <section className="theme-ink py-20">
        <div className="container-x">
          <h2 className="display display-l">The Ritual of Adventure</h2>
          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {[
              ["Before", "The alarm, the dark parking lot, the first sip. The ritual that gets you out the door."],
              ["During", "The session, the ride, the trail, the trip. Whatever gets you outside."],
              ["After", "Back at the café, telling it again. The community that makes it worth doing."],
            ].map(([k, v], i) => (
              <Reveal key={k} delay={i * 0.08}>
                <p className="numeral text-6xl text-sunrise">0{i + 1}</p>
                <p className="display mt-2 text-4xl">{k}</p>
                <p className="mt-2 text-paper/75">{v}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x py-20">
        <h2 className="display display-l">Where to find us</h2>
        <ul className="mt-8 divide-y divide-line border-y border-line-strong">
          {locations.map((l) => (
            <li key={l.slug}>
              <Link href={`/locations/${l.slug}`} className="group flex items-center justify-between gap-4 py-5">
                <span>
                  <span className="display block text-4xl leading-none group-hover:text-accent-text">{l.shortName}</span>
                  <span className="text-muted">
                    {l.address}, {l.city}
                    {l.note ? ` · ${l.note}` : ""}
                  </span>
                </span>
                <ArrowRight className="h-5 w-5 shrink-0 transition-transform group-hover:translate-x-1" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="theme-sand py-16">
        <div className="container-x grid gap-8 md:grid-cols-2">
          <div>
            <h2 className="label-lg">Friends of Sur</h2>
            <p className="mt-3 text-lg">
              Sur has worked with partners including <strong>Tenore</strong> on apparel, <strong>Fellow</strong> on brewing gear, and <strong>Lost Surfboards</strong> at the Bashams café in San Clemente.
            </p>
          </div>
          <div className="text-sm text-muted">
            <h2 className="label-lg text-[var(--fg)]">About this build</h2>
            <p className="mt-3">
              This is a concept and demonstration app. Athletes, member posts, events, menu prices and rewards are fictional or proposed and labeled that way throughout. Café locations and coffee names were checked against surcoffee.com. See <Link href="/credits" className="underline">credits</Link> for media licenses.
            </p>
          </div>
        </div>
      </section>

      <section className="container-x py-16" aria-labelledby="whats-real">
        <h2 id="whats-real" className="label-lg">What&apos;s connected in this build</h2>
        <ul className="mt-6 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {integrationStatus().map((i) => (
            <li key={i.id} className="rounded-sm border border-line p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="font-semibold">{i.name}</p>
                <span className={`label rounded-full px-2 py-1 text-[10px] ${i.state === "verified" ? "bg-kelp text-paper" : i.state === "configured" ? "bg-lowers/50" : "bg-ink/10"}`}>
                  {i.state === "verified" ? "Live" : i.state === "configured" ? "Configured · unverified" : "Demo"}
                </span>
              </div>
              <p className="mt-1 text-sm text-muted">{i.purpose}</p>
              <p className="mt-2 text-xs">{i.note}</p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
