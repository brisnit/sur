import type { Metadata } from "next";
import Link from "next/link";
import { Photo } from "@/components/media/Photo";
import { DaysLeft } from "@/components/ui/DaysLeft";
import { challenges } from "@/content/community";
import { fmtDate } from "@/lib/format";

export const metadata: Metadata = { title: "Challenges", description: "Monthly Lineup challenges with proposed Ritual Club rewards." };

const statusLabel = { open: "Open", judging: "Judging", closed: "Results in" } as const;

export default function ChallengesPage() {
  const order = { open: 0, judging: 1, closed: 2 } as const;
  const list = [...challenges].sort((a, b) => order[a.status] - order[b.status] || a.deadline.localeCompare(b.deadline));
  return (
    <div className="container-x pb-20 pt-10">
      <p className="label text-accent-text">The Lineup</p>
      <h1 className="display display-xl mt-2 leading-[0.8]">Challenges</h1>
      <p className="lede mt-4 max-w-xl">Show up, share it, get recognized. Rewards are for showing up and being creative — never for taking risks.</p>
      <ul className="mt-10 grid gap-4 md:grid-cols-2">
        {list.map((c, i) => (
          <li key={c.slug} className={i === 0 ? "md:col-span-2" : ""}>
            <Link href={`/lineup/challenges/${c.slug}`} className={`group relative flex items-end overflow-hidden rounded-sm bg-espresso p-6 text-paper ${i === 0 ? "min-h-[420px]" : "min-h-[300px]"}`}>
              <Photo id={c.image} alt="" className={`absolute inset-0 ${c.status === "open" ? "opacity-75" : "opacity-45 grayscale"}`} imgClassName="img-zoom" sizes={i === 0 ? "100vw" : "50vw"} preload={i === 0} />
              <span className="absolute inset-0 bg-gradient-to-t from-espresso via-espresso/40 to-transparent" />
              <span className="relative">
                <span className="label flex items-center gap-3">
                  <span className={`rounded-full px-2 py-0.5 ${c.status === "open" ? "bg-sunrise text-espresso" : "border border-paper/40"}`}>{statusLabel[c.status]}</span>
                  {c.status === "open" ? <DaysLeft deadline={c.deadline} /> : <span className="text-paper/70">Closed {fmtDate(c.deadline + "T12:00:00Z")}</span>}
                </span>
                <span className={`display mt-3 block leading-[0.85] ${i === 0 ? "text-[clamp(3rem,7vw,6rem)]" : "text-5xl"}`}>{c.title}</span>
                <span className="mt-2 block max-w-md text-paper/85">{c.tagline}</span>
                {c.reward && <span className="label mt-4 block text-seafoam">Reward: {c.reward} · +{c.rewardPoints} pts (proposed)</span>}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
