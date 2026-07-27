"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { useMotionValueEvent, useScroll } from "framer-motion";

import { DAY_BAND, HUD_DAYS, HUD_FINAL } from "./processContent";

/* ProcessHUD — the sprint-day readout. Fixed chrome, desktop only.
   ─────────────────────────────────────────────────────────────
   The page's governing mechanic is scroll = calendar time
   (docs/process-redesign-plan.md § 1). This HUD is the connective
   tissue: a small mono slate pinned bottom-left that converts page
   progress into sprint days — MON W1 at the hero, FRI W2 by the
   terms, landing on "MON — yours" at the billboard.

   Voice: a recording slate (`● MON W1 · 09:14`) rather than a bare
   label — the timecode grounds the "we record Friday demos" claim
   without a whole film conceit.

   Determinism/parity: the readout is derived ONLY from scroll
   position (like ScrollProgress) — same offset, same text, whether
   animations are on or off. Per-frame updates write textContent on
   refs; no React state inside the scroll handler (house rule).

   SSR: server renders the MON W1 09:00 slate; the scroll listener
   only refines it after hydration. No mounted gate needed because
   initial client render matches the server exactly. */

/* Page progress at which the sprint is over and the slate flips
   to the handover line (the billboard). */
const FINAL_AT = 0.96;

/* Working day runs 09:00 → 17:30 (510 minutes). */
const DAY_MINUTES = 510;
const DAY_START_H = 9;

function clamp01(v: number): number {
  return Math.min(Math.max(v, 0), 1);
}

function dayText(dayIdx: number, withinDay: number): string {
  const minutes = Math.floor(withinDay * DAY_MINUTES);
  const hh = String(DAY_START_H + Math.floor(minutes / 60)).padStart(2, "0");
  const mm = String(minutes % 60).padStart(2, "0");
  return `${HUD_DAYS[dayIdx]} · ${hh}:${mm}`;
}

/* The slate anchors to the Ten-Days section so it can never
   contradict the giant day numeral on stage:
     • before  #process-days — Monday morning, the clock creeping
       toward 09:45 as the reader approaches the sprint;
     • inside  — mirrors the section's own day windows (DAY_BAND,
       the same math ProcessTenDays uses);
     • after   — Friday evening, until the billboard flips it to
       the handover line. */
function slateFor(progress: number): { text: string; live: boolean } {
  if (progress >= FINAL_AT) return { text: HUD_FINAL, live: true };

  const el = document.getElementById("process-days");
  if (el) {
    const rect = el.getBoundingClientRect();
    const span = rect.height - window.innerHeight;

    if (rect.top > 0 || span <= 0) {
      /* Before the sprint: fraction of the approach travelled. */
      const scrolled = window.scrollY;
      const approach =
        scrolled + rect.top > 0 ? clamp01(scrolled / (scrolled + rect.top)) : 0;
      return { text: dayText(0, approach * 0.09), live: false };
    }

    const local = clamp01(-rect.top / span);
    if (local >= 1) return { text: dayText(9, 1 - 0.0001), live: false };

    const t = clamp01(
      (local - DAY_BAND.first) / (DAY_BAND.last - DAY_BAND.first),
    );
    const scaled = Math.min(t * HUD_DAYS.length, HUD_DAYS.length - 0.0001);
    return { text: dayText(Math.floor(scaled), scaled % 1), live: false };
  }

  /* No section on the page (shouldn't happen) — Monday morning. */
  return { text: dayText(0, 0), live: false };
}

export default function ProcessHUD() {
  const textRef = useRef<HTMLSpanElement>(null);
  const dotRef = useRef<HTMLSpanElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [demoShow, setDemoShow] = useState(false);
  const [stampActive, setStampActive] = useState(false);
  const lastDayRef = useRef<number>(-1);
  const lastLiveRef = useRef<boolean>(false);
  const { scrollYProgress } = useScroll();

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const { text, live } = slateFor(v);
    if (textRef.current && textRef.current.textContent !== text) {
      textRef.current.textContent = text;

      /* HUD event: detect Friday crossings (day 4 or 9) */
      const el = document.getElementById("process-days");
      if (el) {
        const rect = el.getBoundingClientRect();
        const span = rect.height - window.innerHeight;

        if (rect.top <= 0 && span > 0) {
          const local = clamp01(-rect.top / span);
          const t = clamp01(
            (local - DAY_BAND.first) / (DAY_BAND.last - DAY_BAND.first),
          );
          const scaled = Math.min(t * HUD_DAYS.length, HUD_DAYS.length - 0.0001);
          const dayIdx = Math.floor(scaled);

          /* Fire DEMO event on Friday crossings (days 4 and 9) */
          if (dayIdx !== lastDayRef.current && (dayIdx === 4 || dayIdx === 9)) {
            requestAnimationFrame(() => {
              setDemoShow(true);
              setTimeout(() => setDemoShow(false), 500);
            });
          }
          lastDayRef.current = dayIdx;
        }
      }

      /* Detect "MON — yours" state change for stamp choreography */
      if (live && !lastLiveRef.current) {
        requestAnimationFrame(() => {
          setStampActive(true);
        });
      }
      lastLiveRef.current = live;
    }

    if (dotRef.current) {
      dotRef.current.style.background = live
        ? "var(--color-accent-green)"
        : "var(--color-primary)";
    }
  });

  return (
    <div
      ref={containerRef}
      aria-hidden
      className="fixed bottom-6 left-6 z-40 hidden items-center gap-2.5 rounded-full border border-border bg-white/80 py-2 pl-3 pr-4 backdrop-blur-[2px] lg:flex"
    >
      <span
        ref={dotRef}
        className="h-2 w-2 rounded-full"
        style={{ background: "var(--color-primary)" }}
      />
      <motion.span
        ref={textRef}
        className="text-[11px] font-medium uppercase tracking-[0.18em] tabular-nums text-foreground-mid"
        style={{
          fontFamily:
            "var(--font-jetbrains-mono), ui-monospace, SFMono-Regular, monospace",
        }}
        animate={stampActive ? { scale: [1, 1.15, 1] } : { scale: 1 }}
        transition={{
          duration: 0.07,
          times: [0, 0.5, 1],
          ease: "easeOut",
        }}
        onAnimationComplete={() => setStampActive(false)}
      >
        MON W1 · 09:00
      </motion.span>

      {/* Friday DEMO chip — appears on day 4/9 crossings */}
      {demoShow && (
        <motion.span
          className="ml-1 rounded-sm border border-accent-warm/60 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-accent-warm"
          style={{
            fontFamily:
              "var(--font-jetbrains-mono), ui-monospace, SFMono-Regular, monospace",
          }}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          transition={{ duration: 0.3 }}
        >
          DEMO
        </motion.span>
      )}
    </div>
  );
}
