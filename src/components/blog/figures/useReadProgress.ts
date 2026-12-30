"use client";

import { useMotionValue, useReducedMotion, useScroll, type MotionValue } from "framer-motion";
import type { RefObject } from "react";

import { useMounted } from "@/lib/useMounted";

/* Reading progress through one figure, 0 → 1, scrubbed by scroll.
 *
 * DESIGN.md §4.1: scroll = time is the site's governing invention, so a
 * figure fills as the reader moves through it, never on a timer.
 * DESIGN.md §4.6: structural scroll choreography is skipped for readers
 * who ask for reduced motion, and SSR + the first client render must
 * agree. Both cases get a constant 1: the finished figure IS the
 * default state. The house MotionProvider forces framer animations on
 * (reducedMotion="never"), so the OS preference is read directly here. */
export function useReadProgress(ref: RefObject<HTMLElement | null>): MotionValue<number> {
  const mounted = useMounted();
  const reduce = useReducedMotion();
  const finished = useMotionValue(1);
  const { scrollYProgress } = useScroll({
    target: ref,
    /* Starts when the figure's top passes 85% of the viewport and
       completes when its bottom reaches the middle: the reader has
       finished it by the time it fills. */
    offset: ["start 85%", "end 50%"],
  });
  return mounted && !reduce ? scrollYProgress : finished;
}

/** Where item `index` of `count` lights up along the 0–1 progress. */
export function threshold(index: number, count: number): number {
  return count <= 1 ? 0.5 : 0.08 + (index / (count - 1)) * 0.84;
}
