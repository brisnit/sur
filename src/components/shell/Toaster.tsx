"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { dismissToast, useToasts } from "@/lib/store";

export function Toaster() {
  const toasts = useToasts();
  return (
    <div
      className="pointer-events-none fixed inset-x-0 z-[90] flex flex-col items-center gap-2 px-4 bottom-[calc(var(--tab-h)+var(--safe-b)+16px)] lg:bottom-6 lg:items-end lg:right-6 lg:left-auto"
      role="status"
      aria-live="polite"
    >
      <AnimatePresence initial={false}>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ type: "spring", damping: 28, stiffness: 380 }}
            className="theme-ink pointer-events-auto flex w-full max-w-[420px] items-start gap-3 rounded-[3px] px-4 py-3 shadow-[0_18px_40px_-18px_rgba(0,0,0,.6)]"
          >
            <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${t.tone === "warn" ? "bg-lowers" : t.tone === "success" ? "bg-seafoam" : "bg-sunrise"}`} aria-hidden />
            <div className="min-w-0 flex-1">
              <p className="text-[0.95rem] font-semibold leading-tight">{t.title}</p>
              {t.body && <p className="mt-0.5 truncate text-sm text-muted">{t.body}</p>}
            </div>
            {t.href && (
              <Link href={t.href} onClick={() => dismissToast(t.id)} className="label shrink-0 self-center text-accent-text underline-offset-4 hover:underline">
                {t.action ?? "View"}
              </Link>
            )}
            <button onClick={() => dismissToast(t.id)} aria-label="Dismiss" className="-mr-1 grid h-8 w-8 shrink-0 place-items-center opacity-60 hover:opacity-100">
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
