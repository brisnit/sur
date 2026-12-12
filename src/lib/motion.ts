"use client";

import { useReducedMotion } from "motion/react";
import { useHydrated } from "./store";

/**
 * Reduced-motion preference that is identical on server and first client render
 * (avoids hydration mismatches), then reflects the user's setting after mount.
 * MotionConfig reducedMotion="user" in AppShell additionally neutralises transforms.
 */
export function useSafeReducedMotion() {
  const reduce = useReducedMotion();
  const hydrated = useHydrated();
  return hydrated && Boolean(reduce);
}

export const easeOut = [0.16, 1, 0.3, 1] as const;
export const easeInOut = [0.65, 0, 0.35, 1] as const;
export const spring = { type: "spring" as const, stiffness: 380, damping: 32 };
