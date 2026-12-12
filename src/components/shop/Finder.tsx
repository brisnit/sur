"use client";

import { ArrowLeft, ArrowRight, Check, RotateCcw } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { ProductArt } from "@/components/product/ProductArt";
import { grindFor, recommend, type FinderAnswers } from "@/lib/finder";
import { money } from "@/lib/pricing";
import { actions } from "@/lib/store";

type Step = {
  key: keyof FinderAnswers;
  q: string;
  options: { value: FinderAnswers[keyof FinderAnswers]; label: string; sub?: string }[];
};

const STEPS: Step[] = [
  {
    key: "method",
    q: "How do you brew at home?",
    options: [
      { value: "espresso", label: "Espresso", sub: "Machine at home" },
      { value: "drip", label: "Drip", sub: "Auto brewer" },
      { value: "pourover", label: "Pour over", sub: "V60, Chemex, Kalita" },
      { value: "frenchpress", label: "French press", sub: "Full immersion" },
      { value: "coldbrew", label: "Cold brew", sub: "Steeped overnight" },
      { value: "moka", label: "Moka pot", sub: "Stovetop" },
      { value: "instant", label: "On the road", sub: "Trailheads & tailgates" },
    ],
  },
  {
    key: "flavor",
    q: "Which flavors pull you in?",
    options: [
      { value: "chocolate", label: "Chocolate", sub: "Dark, cocoa, brownie" },
      { value: "caramel", label: "Caramel", sub: "Toffee, brown sugar" },
      { value: "nutty", label: "Nutty", sub: "Hazelnut, almond" },
      { value: "fruity", label: "Fruity", sub: "Cherry, stone fruit" },
      { value: "floral", label: "Floral", sub: "Bright, tea-like" },
    ],
  },
  {
    key: "roast",
    q: "Pick a roast.",
    options: [
      { value: "Light", label: "Light", sub: "Bright and nuanced" },
      { value: "Medium", label: "Medium", sub: "Balanced and sweet" },
      { value: "Dark", label: "Dark", sub: "Bold and smoky" },
      { value: "any", label: "Surprise me" },
    ],
  },
  {
    key: "strength",
    q: "How strong do you like it?",
    options: [
      { value: 1, label: "1", sub: "Delicate" },
      { value: 2, label: "2", sub: "Light" },
      { value: 3, label: "3", sub: "Balanced" },
      { value: 4, label: "4", sub: "Bold" },
      { value: 5, label: "5", sub: "Full send" },
    ],
  },
  {
    key: "milk",
    q: "Milk or black?",
    options: [
      { value: true, label: "With milk", sub: "Lattes, splash of oat" },
      { value: false, label: "Black", sub: "Nothing added" },
    ],
  },
  {
    key: "caffeine",
    q: "And the caffeine?",
    options: [
      { value: "Full", label: "All of it" },
      { value: "Half", label: "Half-caf" },
      { value: "Decaf", label: "Decaf" },
    ],
  },
];

export function Finder() {
  const [answers, setAnswers] = useState<FinderAnswers>({});
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const done = step >= STEPS.length;
  const results = done ? recommend(answers) : [];

  const choose = (key: keyof FinderAnswers, value: unknown) => {
    setAnswers((a) => ({ ...a, [key]: value }));
    setDir(1);
    setStep((s) => s + 1);
  };
  const back = () => {
    setDir(-1);
    setStep((s) => Math.max(0, s - 1));
  };
  const restart = () => {
    setAnswers({});
    setDir(-1);
    setStep(0);
  };

  return (
    <div className="container-x min-h-[80vh] pb-20 pt-8">
      <div className="flex items-center justify-between">
        <p className="label text-accent-text">Find your ritual</p>
        {!done && (
          <p className="label text-muted" aria-live="polite">
            {step + 1} / {STEPS.length}
          </p>
        )}
      </div>
      <div className="mt-3 grid grid-cols-6 gap-1" aria-hidden>
        {STEPS.map((s, i) => (
          <span key={s.key} className={`h-1 rounded-full transition-colors duration-500 ${i < step || done ? "bg-sunrise" : i === step ? "bg-ink" : "bg-ink/10"}`} />
        ))}
      </div>

      <AnimatePresence mode="wait" custom={dir}>
        {!done ? (
          <motion.section key={step} custom={dir} initial={{ opacity: 0, x: dir * 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: dir * -40 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }} className="pt-10 md:pt-16" aria-labelledby="q">
            <h1 id="q" className="display display-l max-w-3xl leading-[0.88]">
              {STEPS[step].q}
            </h1>
            <div className={`mt-10 grid gap-3 ${STEPS[step].key === "strength" ? "grid-cols-5" : "sm:grid-cols-2 lg:grid-cols-3"}`} role="radiogroup" aria-labelledby="q">
              {STEPS[step].options.map((o) => {
                const on = answers[STEPS[step].key] === o.value;
                return (
                  <button
                    key={String(o.value)}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => choose(STEPS[step].key, o.value)}
                    className={`group flex min-h-[88px] flex-col justify-center rounded-sm border p-5 text-left transition-all hover:-translate-y-0.5 hover:border-ink ${on ? "border-ink bg-ink text-paper" : "border-line-strong bg-paper"} ${STEPS[step].key === "strength" ? "items-center text-center" : ""}`}
                  >
                    <span className={`display leading-none ${STEPS[step].key === "strength" ? "text-5xl" : "text-3xl"}`}>{o.label}</span>
                    {o.sub && <span className={`mt-1 text-sm ${on ? "text-paper/70" : "text-muted"}`}>{o.sub}</span>}
                  </button>
                );
              })}
            </div>
            {step > 0 && (
              <button type="button" onClick={back} className="label mt-8 inline-flex items-center gap-1.5 text-muted hover:text-[var(--fg)]">
                <ArrowLeft className="h-4 w-4" /> Back
              </button>
            )}
          </motion.section>
        ) : (
          <motion.section key="results" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="pt-10" aria-labelledby="res">
            <h1 id="res" className="display display-l leading-[0.88]">
              Your ritual{results.length > 1 ? "s" : ""}.
            </h1>
            {results.length === 0 ? (
              <div className="mt-8">
                <p className="text-lg">Nothing in the current lineup fits all of that. Try loosening the roast or strength.</p>
                <button type="button" onClick={restart} className="btn btn-ink mt-6">
                  <RotateCcw className="h-4 w-4" /> Start over
                </button>
              </div>
            ) : (
              <ol className="mt-10 grid gap-6 lg:grid-cols-3">
                {results.map((r, i) => {
                  const grind = r.product.grinds?.includes(grindFor(answers.method)) ? grindFor(answers.method) : r.product.grinds?.[0];
                  const size = r.product.sizes?.[0]?.label ?? "One";
                  const maxScore = 115;
                  return (
                    <li key={r.product.slug} className={`flex flex-col rounded-sm border p-5 ${i === 0 ? "border-ink bg-paper lg:-mt-4" : "border-line-strong"}`}>
                      <p className="label flex justify-between">
                        <span className={i === 0 ? "text-accent-text" : "text-muted"}>{i === 0 ? "Best match" : `Match ${i + 1}`}</span>
                        <span className="text-muted">{Math.round((Math.min(r.score, maxScore) / maxScore) * 100)}%</span>
                      </p>
                      <Link href={`/shop/${r.product.slug}`} className="group mt-3 block">
                        <div className="relative aspect-[4/3]" style={{ background: `color-mix(in oklab, ${r.product.art.bag} 18%, var(--color-paper))` }}>
                          <ProductArt product={r.product} className="absolute inset-0 h-full w-full p-[8%] transition-transform duration-500 group-hover:-translate-y-1" />
                        </div>
                        <h2 className="display mt-4 text-4xl leading-none group-hover:underline">{r.product.title}</h2>
                      </Link>
                      <p className="mt-1 text-sm text-muted">{r.product.notes?.join(" · ")}</p>
                      <p className="label mt-5 text-muted">Why it matches</p>
                      <ul className="mt-2 flex-1 space-y-1.5 text-sm">
                        {r.reasons.map((x) => (
                          <li key={x} className="flex gap-2">
                            <Check className="mt-0.5 h-4 w-4 shrink-0 text-kelp" aria-hidden />
                            {x}
                          </li>
                        ))}
                      </ul>
                      <button type="button" className={`btn mt-5 w-full justify-between ${i === 0 ? "btn-primary" : "btn-ghost"}`} onClick={() => actions.addProduct(r.product.slug, [size, grind].filter(Boolean).join(" · "))}>
                        <span>Add · {[size, grind].filter(Boolean).join(", ")}</span>
                        <span>{money(r.product.sizes?.[0]?.price ?? r.product.price)}</span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            )}
            <div className="mt-10 flex flex-wrap items-center gap-4 border-t rule pt-6">
              <button type="button" onClick={restart} className="btn btn-ghost">
                <RotateCcw className="h-4 w-4" /> Retake
              </button>
              <Link href="/shop/subscribe" className="label link-u inline-flex items-center gap-1">
                Make it a subscription <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <p className="mt-6 max-w-2xl text-xs text-muted">
              How matching works: caffeine match 40 points (a decaf or half-caf mismatch rules a coffee out), brew method 25, flavor 20, roast 15, strength 10, milk 5. Every point comes with the reason shown above. No sponsored placement.
            </p>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}
