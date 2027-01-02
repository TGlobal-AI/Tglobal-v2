"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

import { ACCENT_WORDS } from "@/components/primitives/AccentTypewriter";

const SERIF = { fontFamily: "var(--font-instrument-serif), serif" } as const;

/* Lock-screen style notifications, word for word from the Services steps. */
const NOTES = [
  { step: "Step 1", title: "Product Discovery", body: "Discovery Completed within 24 hours of contact." },
  { step: "Step 2", title: "Demo Prototype", body: "Demo of the product is sent in 36 hours" },
  { step: "Step 3", title: "PRD Creation", body: "PRD shared and reviewed in 48 hours" },
  { step: "Step 5", title: "AI-Assisted Engineering", body: "First feature live within 5 days" },
  { step: "Step 6", title: "QA & Launch", body: "Coverage report delivered within 12 hours of cut." },
] as const;

export default function HeroGlass() {
  const reduce = useReducedMotion();
  const [word, setWord] = useState(0);
  const [note, setNote] = useState(0);

  useEffect(() => {
    if (reduce) return;
    const a = setInterval(() => setWord((w) => (w + 1) % ACCENT_WORDS.length), 2600);
    const b = setInterval(() => setNote((n) => (n + 1) % NOTES.length), 3200);
    return () => {
      clearInterval(a);
      clearInterval(b);
    };
  }, [reduce]);

  const current = NOTES[note]!;

  return (
    <section
      id="top"
      className="relative z-10 mx-auto grid w-full max-w-[1320px] items-center gap-14 px-5 pb-12 pt-32 sm:px-8 lg:min-h-[100svh] lg:grid-cols-[1.35fr_0.65fr] lg:gap-16 lg:pb-24"
    >
      <div>
        <h1 className="text-[clamp(46px,6.9vw,108px)] font-medium leading-[0.96] tracking-[-0.045em] text-foreground">
          Software, Without
          <br />
          the{" "}
          {/* Every word sits in the same grid cell, so the line keeps
              the width of the longest word and never jumps. */}
          <span className="relative inline-grid overflow-hidden pb-[0.08em] align-baseline">
            {ACCENT_WORDS.map((w) => (
              <span key={w} aria-hidden className="invisible col-start-1 row-start-1 italic" style={SERIF}>
                {w}
              </span>
            ))}
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={ACCENT_WORDS[word]}
                initial={{ y: "60%", opacity: 0 }}
                animate={{ y: "0%", opacity: 1 }}
                exit={{ y: "-60%", opacity: 0 }}
                transition={{ type: "spring", stiffness: 240, damping: 28 }}
                className="col-start-1 row-start-1 italic text-primary"
                style={SERIF}
              >
                {ACCENT_WORDS[word]}
              </motion.span>
            </AnimatePresence>
          </span>
        </h1>

        <p className="mt-8 max-w-[36ch] text-[clamp(18px,1.6vw,22px)] leading-snug text-foreground/70">
          A new way to build: ideas turn into systems, and systems turn into products. AI-native
          engineering that ships 4× faster, with humans still in charge.
        </p>

        <div className="mt-10 flex flex-wrap items-center gap-3">
          <Link
            href="#book-a-call"
            className="gl-tint gl-press inline-flex h-14 items-center rounded-full px-7 text-[17px] font-medium"
          >
            Book a call with us
          </Link>
          <Link
            href="#how"
            className="gl-press inline-flex h-14 items-center rounded-full px-5 text-[17px] font-medium text-primary hover:underline"
          >
            See how it works
          </Link>
        </div>
      </div>

      {/* Lock-screen stack: one readable notification, two bare
          cards peeking out below it, the way iOS groups them. */}
      <div className="relative mx-auto w-full max-w-[400px] lg:mx-0 lg:justify-self-end">
        <p className="mb-4 text-[15px] font-semibold text-foreground/60">Your first sprint</p>
        <div className="relative h-[132px]" aria-live="off">
          <span aria-hidden className="gm absolute inset-x-8 top-6 h-[100px] rounded-[24px] opacity-50" />
          <span aria-hidden className="gm absolute inset-x-4 top-3 h-[100px] rounded-[24px] opacity-80" />
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={current.title}
              initial={reduce ? false : { opacity: 0, y: -14, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              transition={{ type: "spring", stiffness: 260, damping: 30 }}
              className="gm gm-thick absolute inset-x-0 top-0 rounded-[24px] p-4"
            >
              <div className="flex items-start gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[11px] bg-[#0e0a1e] text-white">
                  <span className="text-[14px] font-semibold tracking-tight">TG</span>
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="truncate text-[15px] font-semibold text-foreground">{current.title}</p>
                    <span className="shrink-0 text-[13px] text-foreground/45">{current.step}</span>
                  </div>
                  <p className="mt-0.5 text-[15px] leading-snug text-foreground/70">{current.body}</p>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="mt-3 flex items-center gap-1.5 pl-1">
          {NOTES.map((n, i) => (
            <span
              key={n.title}
              className={`h-1.5 rounded-full bg-foreground/60 transition-all duration-500 ${i === note ? "w-5" : "w-1.5 opacity-35"}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
