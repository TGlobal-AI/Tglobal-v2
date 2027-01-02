"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Play } from "lucide-react";

import { ACCENT_WORDS } from "@/components/primitives/AccentTypewriter";
import SprintActivity from "./SprintActivity";

const SERIF = { fontFamily: "var(--font-instrument-serif), serif" } as const;

export default function HeroGlass() {
  const reduce = useReducedMotion();
  const [word, setWord] = useState(0);

  useEffect(() => {
    if (reduce) return;
    const a = setInterval(() => setWord((w) => (w + 1) % ACCENT_WORDS.length), 2600);
    return () => clearInterval(a);
  }, [reduce]);

  return (
    <section id="top" className="relative isolate z-10 w-full">
      {/* The live hero's backdrop, glassed up: dot grid, reeded columns,
          brand glow, and a slow sheet of light sweeping across. */}
      <div aria-hidden className="gw-hero-bg">
        <div className="gw-hero-dots" />
        <div className="gw-hero-reeds hidden sm:block" />
        <div className="gw-hero-glow left-[8%] top-[18%] h-[300px] w-[300px]" />
        <div className="gw-hero-glow left-[42%] top-[8%] h-[260px] w-[260px] opacity-25" />
        <div className="gw-hero-glow right-[6%] top-[30%] h-[320px] w-[320px]" />
        <div className="gw-hero-sweep" />
      </div>

      <div className="mx-auto grid w-full max-w-[1320px] items-center gap-14 px-5 pb-16 pt-32 sm:px-8 lg:min-h-[100svh] lg:grid-cols-[1.3fr_0.7fr] lg:gap-14 lg:pb-24">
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

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Link href="#book-a-call" className="btn-3d h-[60px] gap-3 pl-7 pr-2 text-[17px]">
              <span>Book a call with us</span>
              <span className="btn-orb grid h-11 w-11 place-items-center rounded-full bg-white text-primary shadow-[inset_0_-2px_4px_rgba(75,40,255,0.18),0_4px_10px_-4px_rgba(20,6,90,0.6)]">
                <ArrowRight aria-hidden className="h-5 w-5" />
              </span>
            </Link>
            <Link href="#how" className="btn-glass3d h-[60px] gap-3 pl-2 pr-7 text-[17px]">
              <span className="btn-orb grid h-11 w-11 place-items-center rounded-full bg-[linear-gradient(160deg,#a08cff,#4b28ff)] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_6px_14px_-6px_rgba(75,40,255,0.9)]">
                <Play aria-hidden className="ml-0.5 h-4 w-4 fill-current" />
              </span>
              <span>See how it works</span>
            </Link>
          </div>
        </div>

        <SprintActivity />
      </div>
    </section>
  );
}
