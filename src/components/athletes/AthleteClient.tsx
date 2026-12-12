"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { ArrowRight, Coffee, Pencil } from "lucide-react";
import { useMemo } from "react";
import { PostCard } from "@/components/cards";
import { Photo } from "@/components/media/Photo";
import { athleteBySlug } from "@/content/athletes";
import { communityPosts } from "@/content/community";
import { menuItemById } from "@/content/menu";
import { describeSelection, money, unitPrice } from "@/lib/pricing";
import { actions, allPosts, useDemo, useHydrated } from "@/lib/store";
import { isPubliclyListed } from "@/lib/visibility";

/** Signature feature — Drink What They Drink. */
export function RitualCard({ slug }: { slug: string }) {
  const a = athleteBySlug(slug)!;
  const router = useRouter();
  const item = menuItemById(a.ritual.order.menuItemId)!;
  const desc = describeSelection(a.ritual.order);
  const price = unitPrice(a.ritual.order);
  const first = a.name.split(" ")[0];
  return (
    <section className="relative overflow-hidden bg-sunrise text-espresso" aria-labelledby="ritual">
      <div className="container-x grid items-center gap-10 py-16 md:grid-cols-12 md:py-24">
        <div className="md:col-span-7">
          <p className="label flex items-center gap-2">
            <Coffee className="h-4 w-4" /> Drink what they drink
          </p>
          <p className="display display-m mt-6 opacity-70">{a.ritual.moment}</p>
          <p className="serif mt-6 text-3xl italic">My ritual</p>
          <h2 id="ritual" className="display display-l mt-1">
            {a.ritual.description}
          </h2>
          <p className="mt-5 max-w-md text-lg">
            {desc.label}
            {desc.detail !== "As it comes" ? ` — ${desc.detail}` : ""}. {money(price)} at any Sur café.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button
              className="btn btn-ink"
              onClick={() => {
                actions.setCafeLocation(a.homeLocation);
                router.push(`/order?ritual=${a.slug}`);
              }}
            >
              Order this drink <ArrowRight className="h-4 w-4" />
            </button>
            <button
              className="btn btn-ghost [--line-strong:var(--sur-espresso)]"
              onClick={() => {
                actions.setCafeLocation(a.homeLocation);
                router.push(`/order?ritual=${a.slug}&edit=1`);
              }}
            >
              <Pencil className="h-4 w-4" /> Make it yours
            </button>
          </div>
          <p className="label mt-5 opacity-70">Shared by {first} · fictional demo athlete · you can change anything before you order</p>
        </div>
        <motion.div className="relative md:col-span-5" initial={{ rotate: -4, y: 40, opacity: 0 }} whileInView={{ rotate: -2, y: 0, opacity: 1 }} viewport={{ once: true }} transition={{ type: "spring", damping: 18, stiffness: 120 }}>
          <div className="relative mx-auto aspect-[4/5] w-[80%] bg-paper p-3 shadow-[0_40px_60px_-30px_rgba(0,0,0,.6)]">
            <Photo id={item.image ?? "coffee-iced-terrace"} alt={item.name} className="h-[82%] w-full" sizes="40vw" />
            <p className="serif mt-3 text-center text-2xl italic">{first}&rsquo;s usual</p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export function AthleteSessions({ slug }: { slug: string }) {
  const s = useDemo();
  const hydrated = useHydrated();
  const posts = useMemo(() => (hydrated ? allPosts(s) : communityPosts).filter((p) => isPubliclyListed(p) && p.tagged.includes(slug)), [s, hydrated, slug]);
  if (!posts.length)
    return (
      <p className="text-muted">
        No community sessions tagged yet. <Link href="/lineup/drop" className="underline">Tag this athlete in your clip.</Link>
      </p>
    );
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
      {posts.slice(0, 4).map((p) => (
        <PostCard key={p.id} post={p} />
      ))}
    </div>
  );
}

export function AskQuestion({ name }: { name: string }) {
  return (
    <form
      className="mt-6 flex gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        const f = e.currentTarget;
        const input = f.elements.namedItem("q") as HTMLInputElement;
        if (!input.value.trim()) return;
        actions.addComment(`ask:${name}`, input.value);
        input.value = "";
      }}
    >
      <label htmlFor="ask" className="sr-only">
        Ask {name} a question
      </label>
      <input id="ask" name="q" className="field" placeholder={`Ask ${name.split(" ")[0]} something…`} maxLength={280} />
      <button className="btn btn-ink shrink-0">Ask</button>
    </form>
  );
}
