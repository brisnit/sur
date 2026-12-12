"use client";

import { useSafeReducedMotion } from "@/lib/motion";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";

type Props = {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  /** bottom sheet on mobile; side panel on desktop. "center" = dialog everywhere. */
  variant?: "sheet" | "center" | "full";
  hideTitle?: boolean;
  footer?: ReactNode;
  tone?: "light" | "ink";
};

/** Accessible modal: focus trap, Escape to close, scroll lock, restores focus. */
export function Sheet({ open, onClose, title, children, variant = "sheet", hideTitle, footer, tone = "light" }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const reduce = useSafeReducedMotion();

  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const html = document.documentElement;
    const prevOverflow = html.style.overflow;
    html.style.overflow = "hidden";
    const t = setTimeout(() => {
      const el = ref.current?.querySelector<HTMLElement>("[data-autofocus], button, [href], input, select, textarea");
      el?.focus();
    }, 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && ref.current) {
        const f = ref.current.querySelectorAll<HTMLElement>('button:not([disabled]), [href], input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])');
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      html.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
      prev?.focus?.();
    };
  }, [open, onClose]);

  if (typeof document === "undefined") return null;

  const panel =
    variant === "center"
      ? "left-1/2 top-1/2 w-[min(92vw,560px)] max-h-[88dvh] -translate-x-1/2 -translate-y-1/2"
      : variant === "full"
        ? "inset-0"
        : "inset-x-0 bottom-0 max-h-[92dvh] md:inset-y-0 md:left-auto md:right-0 md:max-h-none md:w-[480px]";

  const initial = reduce ? { opacity: 0 } : variant === "sheet" ? { y: "100%" } : variant === "full" ? { opacity: 0 } : { opacity: 0, scale: 0.96 };
  const animate = reduce ? { opacity: 1 } : variant === "sheet" ? { y: 0 } : variant === "full" ? { opacity: 1 } : { opacity: 1, scale: 1 };

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[80]" role="presentation">
          <motion.div className="absolute inset-0 bg-espresso/60 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className={`absolute flex flex-col overflow-hidden ${tone === "ink" ? "theme-ink" : "bg-paper text-ink"} ${panel} ${variant === "sheet" ? "rounded-t-[14px] md:rounded-none" : variant === "center" ? "rounded-[4px]" : ""}`}
            initial={initial}
            animate={animate}
            exit={initial}
            transition={reduce ? { duration: 0.15 } : { type: "spring", damping: 32, stiffness: 340, mass: 0.9 }}
            drag={variant === "sheet" && !reduce ? "y" : false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 120 || info.velocity.y > 600) onClose();
            }}
          >
            {variant === "sheet" && <div className="mx-auto mt-2.5 h-1 w-10 shrink-0 rounded-full bg-current opacity-20 md:hidden" aria-hidden />}
            <div className={`flex shrink-0 items-center justify-between gap-4 px-5 pb-3 pt-4 md:px-7 md:pt-6 ${hideTitle ? "absolute right-0 top-0 z-10" : ""}`}>
              <h2 id={titleId} className={hideTitle ? "sr-only" : "display display-xs"}>
                {title}
              </h2>
              <button onClick={onClose} className="grid h-11 w-11 place-items-center rounded-full hover:bg-black/5" aria-label="Close">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-6 md:px-7">{children}</div>
            {footer && <div className="shrink-0 border-t rule px-5 py-4 pb-[calc(1rem+var(--safe-b))] md:px-7">{footer}</div>}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
