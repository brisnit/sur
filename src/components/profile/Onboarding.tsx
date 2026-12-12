"use client";

import { ArrowRight, Check } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Photo } from "@/components/media/Photo";
import { ProductArt } from "@/components/product/ProductArt";
import { locations, sports } from "@/content/places";
import { coffees } from "@/content/products";
import { actions, useDemo } from "@/lib/store";
import type { SportSlug } from "@/lib/types";

const STEPS = ["What gets you outside?", "Where's your local?", "What's in your cup?"] as const;

export function Onboarding() {
  const s = useDemo();
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [interests, setInterests] = useState<SportSlug[]>(s.profile.interests);
  const [cafe, setCafe] = useState(s.profile.favoriteLocation);
  const [coffee, setCoffee] = useState(s.profile.favoriteProduct ?? "");

  const finish = () => {
    actions.completeOnboarding({ interests, favoriteLocation: cafe, favoriteProduct: coffee || undefined });
    router.push("/");
  };

  return (
    <div className="container-x min-h-[85vh] pb-32 pt-8">
      <div className="flex items-center justify-between">
        <p className="label text-accent-text">Welcome to Sur</p>
        <Link href="/" className="label text-muted hover:text-[var(--fg)]">
          Skip for now
        </Link>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-1" aria-hidden>
        {STEPS.map((x, i) => (
          <span key={x} className={`h-1 rounded-full ${i <= step ? "bg-sunrise" : "bg-ink/10"}`} />
        ))}
      </div>
        <motion.section key={step} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className="pt-10" aria-labelledby="ob-h">
          <p className="label text-muted">
            {step + 1} / {STEPS.length}
          </p>
          <h1 id="ob-h" className="display display-l mt-2 leading-[0.88]">
            {STEPS[step]}
          </h1>
          {step === 0 && (
            <>
              <p className="mt-2 text-muted">Pick as many as you like. We use these to tune For You — nothing else.</p>
              <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                {sports.map((sp) => {
                  const on = interests.includes(sp.slug);
                  return (
                    <li key={sp.slug}>
                      <button type="button" aria-pressed={on} onClick={() => setInterests((x) => (on ? x.filter((y) => y !== sp.slug) : [...x, sp.slug]))} className={`group relative block aspect-[4/5] w-full overflow-hidden rounded-sm text-left ${on ? "ring-4 ring-sunrise" : ""}`}>
                        <Photo id={sp.image} alt="" className="absolute inset-0" imgClassName={on ? "" : "grayscale-[60%]"} sizes="200px" />
                        <span className="absolute inset-0 bg-gradient-to-t from-espresso/85 to-transparent" />
                        <span className="display absolute bottom-3 left-3 text-3xl leading-none text-paper">{sp.name}</span>
                        {on && (
                          <span className="absolute right-3 top-3 grid h-7 w-7 place-items-center rounded-full bg-sunrise text-espresso">
                            <Check className="h-4 w-4" aria-hidden />
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
          {step === 1 && (
            <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3" role="radiogroup" aria-labelledby="ob-h">
              {locations.map((l) => (
                <li key={l.slug}>
                  <button type="button" role="radio" aria-checked={cafe === l.slug} onClick={() => setCafe(l.slug)} className={`flex w-full items-center gap-4 rounded-sm border p-3 text-left ${cafe === l.slug ? "border-ink bg-ink text-paper" : "border-line-strong bg-paper"}`}>
                    <Photo id={l.image} alt="" className="h-16 w-16 shrink-0 rounded-sm" sizes="64px" />
                    <span>
                      <span className="display block text-2xl leading-none">{l.shortName}</span>
                      <span className="text-sm opacity-70">{l.address}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {step === 2 && (
            <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5" role="radiogroup" aria-labelledby="ob-h">
              {coffees.slice(0, 10).map((p) => (
                <li key={p.slug}>
                  <button type="button" role="radio" aria-checked={coffee === p.slug} onClick={() => setCoffee(p.slug)} className={`w-full rounded-sm border p-2 text-left ${coffee === p.slug ? "border-ink ring-2 ring-ink" : "border-line"}`}>
                    <span className="relative block aspect-square" style={{ background: `color-mix(in oklab, ${p.art.bag} 18%, var(--color-paper))` }}>
                      <ProductArt product={p} className="absolute inset-0 h-full w-full p-[10%]" />
                    </span>
                    <span className="mt-2 block text-sm font-semibold leading-tight">{p.title}</span>
                    <span className="text-xs text-muted">{p.notes?.slice(0, 2).join(" · ")}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </motion.section>
      <div className="fixed inset-x-0 bottom-[calc(var(--tab-h)+var(--safe-b))] z-30 border-t rule bg-[var(--bg)]/95 backdrop-blur lg:static lg:mt-10 lg:border-0 lg:bg-transparent">
        <div className="container-x flex justify-between gap-3 py-3 lg:px-0">
          <button type="button" className="btn btn-ghost" onClick={() => setStep((x) => x - 1)} disabled={step === 0}>
            Back
          </button>
          {step < STEPS.length - 1 ? (
            <button type="button" className="btn btn-ink" onClick={() => setStep((x) => x + 1)} disabled={step === 0 && !interests.length}>
              Next <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button type="button" className="btn btn-primary" onClick={finish}>
              Start my ritual <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
