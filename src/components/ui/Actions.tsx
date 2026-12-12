"use client";

import { useSafeReducedMotion } from "@/lib/motion";
import { AnimatePresence, motion } from "motion/react";
import { Bookmark, Check, Plus, Share2 } from "lucide-react";
import { useState } from "react";
import { actions, toast, useDemo, useHydrated } from "@/lib/store";
import { compact } from "@/lib/format";

export function SaveButton({ itemKey, label, variant = "icon", className = "" }: { itemKey: string; label: string; variant?: "icon" | "button"; className?: string }) {
  const s = useDemo();
  const hydrated = useHydrated();
  const saved = hydrated && s.saved.includes(itemKey);
  if (variant === "button") {
    return (
      <button onClick={() => actions.toggleSave(itemKey, label)} aria-pressed={saved} className={`btn btn-ghost ${className}`}>
        <Bookmark className={`h-4 w-4 ${saved ? "fill-current" : ""}`} />
        {saved ? "Saved" : "Save"}
      </button>
    );
  }
  return (
    <button onClick={() => actions.toggleSave(itemKey, label)} aria-pressed={saved} aria-label={saved ? `Remove ${label} from saved` : `Save ${label}`} className={`grid h-11 w-11 place-items-center rounded-full transition hover:bg-current/10 ${className}`}>
      <Bookmark className={`h-5 w-5 transition ${saved ? "fill-current" : ""}`} />
    </button>
  );
}

export function FollowButton({ followKey, name, className = "", tone = "ghost" }: { followKey: string; name: string; className?: string; tone?: "ghost" | "light" | "primary" }) {
  const s = useDemo();
  const hydrated = useHydrated();
  const following = hydrated && s.follows.includes(followKey);
  return (
    <button
      onClick={() => actions.toggleFollow(followKey, name)}
      aria-pressed={following}
      className={`btn ${following ? (tone === "light" ? "btn-light" : "btn-ink") : tone === "light" ? "btn-ghost text-paper [--line-strong:rgb(247_242_231/.8)] hover:!text-ink hover:!bg-paper" : tone === "primary" ? "btn-primary" : "btn-ghost"} ${className}`}
    >
      {following ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
      {following ? "Following" : "Follow"}
    </button>
  );
}

export function ShareButton({ title, path, className = "" }: { title: string; path: string; className?: string }) {
  const share = async () => {
    const url = `${window.location.origin}${path}`;
    try {
      if (navigator.share) await navigator.share({ title, url });
      else {
        await navigator.clipboard.writeText(url);
        toast({ title: "Link copied", body: title });
      }
    } catch {
      /* user cancelled */
    }
  };
  return (
    <button onClick={share} aria-label={`Share ${title}`} className={`grid h-11 w-11 place-items-center rounded-full transition hover:bg-current/10 ${className}`}>
      <Share2 className="h-5 w-5" />
    </button>
  );
}

/**
 * STOKED — Sur's community reaction. A small sun that rises and throws rays.
 * Restrained by design: one gesture, no counters racing, no confetti.
 */
export function StokedButton({ postId, base, className = "", tone = "default" }: { postId: string; base: number; className?: string; tone?: "default" | "light" }) {
  const s = useDemo();
  const hydrated = useHydrated();
  const reduce = useSafeReducedMotion();
  const on = hydrated && s.stoked.includes(postId);
  const [burst, setBurst] = useState(0);
  const count = base + (on ? 1 : 0);
  return (
    <button
      onClick={() => {
        if (!on) setBurst((b) => b + 1);
        actions.toggleStoked(postId);
      }}
      aria-pressed={on}
      aria-label={`${on ? "Remove stoked" : "Get stoked"} — ${count} stoked`}
      className={`group inline-flex min-h-11 items-center gap-2 rounded-full pl-1.5 pr-3.5 transition ${on ? "bg-sunrise text-espresso" : tone === "light" ? "bg-white/12 text-paper hover:bg-white/20" : "bg-ink/[0.06] hover:bg-ink/[0.1]"} ${className}`}
    >
      <span className="relative grid h-8 w-8 place-items-center">
        <svg viewBox="0 0 32 32" className="h-6 w-6 overflow-visible" aria-hidden>
          <motion.g animate={on && !reduce ? { y: [4, -1, 0] } : { y: 0 }} transition={{ duration: 0.5, ease: [0.34, 1.56, 0.64, 1] }} key={on ? "on" : "off"}>
            <circle cx="16" cy="18" r="6" fill={on ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" />
          </motion.g>
          <path d="M5 24h22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <AnimatePresence>
            {!reduce &&
              burst > 0 &&
              on &&
              [0, 1, 2, 3, 4].map((i) => {
                const a = (-150 + i * 30) * (Math.PI / 180);
                return (
                  <motion.line
                    key={`${burst}-${i}`}
                    x1={16 + Math.cos(a) * 9}
                    y1={18 + Math.sin(a) * 9}
                    x2={16 + Math.cos(a) * 13}
                    y2={18 + Math.sin(a) * 13}
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: [0, 1, 0] }}
                    transition={{ duration: 0.7, delay: 0.12 + i * 0.03 }}
                  />
                );
              })}
          </AnimatePresence>
        </svg>
      </span>
      <span className="label tabular-nums">{on ? "Stoked" : "Stoked"} · {compact(count)}</span>
    </button>
  );
}
