"use client";

import { useSafeReducedMotion } from "@/lib/motion";
import { motion, useScroll, useTransform } from "motion/react";
import { useRef, type ReactNode } from "react";

export function Reveal({ children, delay = 0, className = "", y = 28, as = "div" }: { children: ReactNode; delay?: number; className?: string; y?: number; as?: "div" | "li" | "section" }) {
  const reduce = useSafeReducedMotion();
  const Comp = motion[as];
  return (
    <Comp
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 0.9, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </Comp>
  );
}

/** Image reveal mask: wipes the frame open as it enters the viewport. */
export function MaskReveal({ children, className = "", from = "bottom" }: { children: ReactNode; className?: string; from?: "bottom" | "left" }) {
  const reduce = useSafeReducedMotion();
  const hidden = from === "bottom" ? "inset(100% 0 0 0)" : "inset(0 100% 0 0)";
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { clipPath: hidden }}
      whileInView={{ clipPath: "inset(0% 0 0 0)" }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 1.2, ease: [0.65, 0, 0.35, 1] }}
    >
      <motion.div className="h-full w-full" initial={reduce ? false : { scale: 1.18 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1] }}>
        {children}
      </motion.div>
    </motion.div>
  );
}

/** Subtle vertical parallax for layered imagery. */
export function Parallax({ children, className = "", amount = 60 }: { children: ReactNode; className?: string; amount?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useSafeReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [-amount, amount]);
  return (
    <div ref={ref} className={`overflow-hidden ${className}`}>
      <motion.div style={{ y, height: `calc(100% + ${amount * 2}px)`, marginTop: -amount }}>
        {children}
      </motion.div>
    </div>
  );
}

/** Word-by-word headline reveal on scroll. */
export function SplitHeadline({ text, className = "" }: { text: string; className?: string }) {
  const reduce = useSafeReducedMotion();
  const words = text.split(" ");
  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      {words.map((w, i) => (
        <span key={i} className="inline-block overflow-hidden pb-[0.08em] align-bottom" aria-hidden>
          <motion.span
            className="inline-block"
            initial={reduce ? false : { y: "105%" }}
            whileInView={{ y: "0%" }}
            viewport={{ once: true, margin: "0px 0px -8% 0px" }}
            transition={{ duration: 0.9, delay: i * 0.06, ease: [0.16, 1, 0.3, 1] }}
          >
            {w}
            {i < words.length - 1 ? " " : ""}
          </motion.span>
        </span>
      ))}
    </span>
  );
}
