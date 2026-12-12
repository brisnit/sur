import type { Metadata } from "next";
import Link from "next/link";
import { Photo } from "@/components/media/Photo";
import { photos } from "@/content/media";
import { footage } from "@/content/watch";

export const metadata: Metadata = { title: "Credits & licenses", description: "Attribution for every photo and video in this demo." };

export default function CreditsPage() {
  const list = Object.values(photos);
  return (
    <div className="container-x pb-20 pt-10">
      <p className="label text-accent-text">Credits</p>
      <h1 className="display display-xl mt-2 leading-[0.8]">Thank you, photographers.</h1>
      <div className="mt-6 max-w-2xl space-y-3 text-muted">
        <p>Every photo and video in this concept is openly licensed from Wikimedia Commons. People shown are not affiliated with Sur Coffee and do not endorse it. Athletes, members and their stories in this demo are fictional.</p>
        <p>
          This is a concept and demonstration build: nothing here is a live offer, order or partnership until Sur approves it. Café addresses, hours and coffee names were checked against surcoffee.com. The full manifest also lives at <code className="text-[var(--fg)]">public/media/ATTRIBUTION.md</code>.
        </p>
      </div>

      <section className="mt-12" aria-labelledby="video-h">
        <h2 id="video-h" className="label-lg mb-4 border-b border-line-strong pb-2">
          Video
        </h2>
        <ul className="divide-y divide-line">
          {Object.entries(footage).map(([k, f]) => (
            <li key={k} className="grid gap-1 py-3 sm:grid-cols-[200px_1fr_auto]">
              <span className="font-mono text-sm">{f.webm.split("/").pop()}</span>
              <span>{f.credit}</span>
              <a href={f.source} target="_blank" rel="noopener noreferrer" className="label link-u">
                Source
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-12" aria-labelledby="photo-h">
        <h2 id="photo-h" className="label-lg mb-4 border-b border-line-strong pb-2">
          Photography · {list.length}
        </h2>
        <ul className="grid gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((p) => (
            <li key={p.id} className="flex gap-3">
              <Photo id={p.id as keyof typeof photos} alt="" className="h-16 w-16 shrink-0 rounded-sm" sizes="64px" />
              <div className="min-w-0 text-sm">
                <p className="truncate font-medium" title={p.title}>
                  {p.title}
                </p>
                <p className="truncate text-muted">{p.author}</p>
                <p className="flex gap-3">
                  <a href={p.licenseUrl || p.source} target="_blank" rel="noopener noreferrer" className="link-u text-xs">
                    {p.license}
                  </a>
                  <a href={p.source} target="_blank" rel="noopener noreferrer" className="link-u text-xs">
                    Source
                  </a>
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-12 max-w-2xl text-sm text-muted">
        <h2 className="label-lg mb-3 text-[var(--fg)]">Type & icons</h2>
        <p>League Gothic, Instrument Serif, Inter Tight and IBM Plex Mono via Google Fonts (SIL Open Font License). Icons from Lucide (ISC). Packaging illustrations, passport stamps and the sun mark are original artwork made for this concept.</p>
        <p className="mt-4">
          Questions about a credit? <Link href="/about" className="underline">See About</Link>.
        </p>
      </section>
    </div>
  );
}
