import { Check, LifeBuoy, Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ChallengeEntries } from "@/components/community/ChallengeEntries";
import { Photo } from "@/components/media/Photo";
import { Immersive } from "@/components/shell/AppShell";
import { DaysLeft } from "@/components/ui/DaysLeft";
import { DetailSkeleton } from "@/components/ui/PageSkeleton";
import { challengeBySlug, challenges } from "@/content/community";
import { fmtDate } from "@/lib/format";

export function generateStaticParams() {
  return challenges.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/lineup/challenges/[slug]">): Promise<Metadata> {
  const c = challengeBySlug((await params).slug);
  return c ? { title: c.title, description: c.tagline } : {};
}

async function ChallengeBody({ params }: { params: PageProps<"/lineup/challenges/[slug]">["params"] }) {
  const c = challengeBySlug((await params).slug);
  if (!c) notFound();
  return (
    <>
      <section className="relative flex min-h-[78svh] items-end overflow-hidden bg-espresso text-paper">
        <Photo id={c.image} alt="" className="absolute inset-0" preload sizes="100vw" />
        <div className="scrim-full absolute inset-0" />
        <div className="container-x relative pb-[calc(var(--tab-h)+2rem)] pt-40 lg:pb-14">
          <p className="label text-sunrise">
            Challenge · {c.status === "open" ? <DaysLeft deadline={c.deadline} /> : c.status === "judging" ? "Judging now" : `Closed ${fmtDate(c.deadline + "T12:00:00Z")}`}
          </p>
          <h1 className="display display-xl mt-2 leading-[0.8]">{c.title}</h1>
          <p className="serif mt-3 text-2xl italic text-paper/85">{c.tagline}</p>
          {c.status === "open" && (
            <Link href={`/lineup/drop?challenge=${c.slug}`} className="btn btn-primary mt-8">
              <Plus className="h-4 w-4" /> Enter the challenge
            </Link>
          )}
        </div>
      </section>
      <section className="container-x grid gap-10 py-12 lg:grid-cols-[1.3fr_1fr]">
        <div>
          <p className="text-xl leading-relaxed">{c.description}</p>
          <h2 className="label-lg mt-10">How to enter</h2>
          <ul className="mt-3 space-y-2">
            {c.guidelines.map((g) => (
              <li key={g} className="flex gap-3">
                <Check className="mt-1 h-4 w-4 shrink-0 text-kelp" aria-hidden />
                {g}
              </li>
            ))}
          </ul>
        </div>
        <aside className="space-y-4">
          <div className="rounded-sm border border-line-strong bg-paper p-5">
            <p className="label text-muted">Reward</p>
            <p className="display mt-1 text-3xl leading-none">{c.reward ?? "Recognition"}</p>
            <p className="mt-2 text-sm">+{c.rewardPoints} Ritual Club points for an approved entry, once per member.</p>
            <p className="mt-2 text-xs text-muted">Proposed value — pending approval. Points are awarded for participation, never for difficulty or risk.</p>
          </div>
          <div className="flex gap-3 rounded-sm bg-seafoam/40 p-5">
            <LifeBuoy className="h-5 w-5 shrink-0" aria-hidden />
            <p className="text-sm">
              <strong>Stay safe. </strong>
              {c.safety}
            </p>
          </div>
          <p className="text-xs text-muted">
            Open {fmtDate(c.opensAt + "T12:00:00Z")} – {fmtDate(c.deadline + "T12:00:00Z")}. See the <Link href="/guidelines" className="underline">community guidelines</Link>.
          </p>
        </aside>
      </section>
      <ChallengeEntries challenge={c} />
    </>
  );
}

export default function ChallengePage({ params }: PageProps<"/lineup/challenges/[slug]">) {
  return (
    <>
      <Immersive />
      <Suspense fallback={<DetailSkeleton />}>
        <ChallengeBody params={params} />
      </Suspense>
    </>
  );
}
