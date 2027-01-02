"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion, useSpring } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";

import { ACCENT_WORDS } from "@/components/primitives/AccentTypewriter";
import { LENS_SIZE as LENS } from "./GlassDefs";

const SERIF = { fontFamily: "var(--font-instrument-serif), serif" } as const;
const MONO = { fontFamily: "var(--font-mono), 'JetBrains Mono', monospace" } as const;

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
    const b = setInterval(() => setNote((n) => (n + 1) % NOTES.length), 2800);
    return () => {
      clearInterval(a);
      clearInterval(b);
    };
  }, [reduce]);

  /* ── Lens: drifts on its own, follows the pointer when it's near ── */
  const stageRef = useRef<HTMLDivElement>(null);
  const x = useSpring(0, { stiffness: 110, damping: 18, mass: 0.9 });
  const y = useSpring(0, { stiffness: 110, damping: 18, mass: 0.9 });
  const pointer = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const place = () => {
      const r = el.getBoundingClientRect();
      return { w: r.width, h: r.height };
    };
    let { w, h } = place();
    x.jump(w * 0.62 - LENS / 2);
    y.jump(h * 0.62 - LENS / 2);
    if (reduce) return;

    let raf = 0;
    let visible = true;
    const t0 = performance.now();
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (!visible) return;
      if (pointer.current) {
        x.set(pointer.current.x - LENS / 2);
        y.set(pointer.current.y - LENS / 2);
      } else {
        const t = (now - t0) / 1000;
        x.set(w * (0.5 + 0.34 * Math.sin(t * 0.35)) - LENS / 2);
        y.set(h * (0.55 + 0.28 * Math.sin(t * 0.61 + 1.2)) - LENS / 2);
      }
    };
    raf = requestAnimationFrame(tick);
    const io = new IntersectionObserver(([e]) => (visible = !!e?.isIntersecting));
    io.observe(el);
    const onResize = () => ({ w, h } = place());
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("resize", onResize);
    };
  }, [reduce, x, y]);

  return (
    <section id="top" className="relative z-10 mx-auto grid w-full max-w-[1320px] items-center gap-12 px-5 pb-12 pt-28 lg:min-h-[100svh] lg:pb-24 sm:px-8 lg:grid-cols-[1.45fr_0.55fr] lg:gap-10 lg:pt-28">
      <div>
        <span className="gl inline-flex items-center gap-2 rounded-full py-1.5 pl-1.5 pr-4 text-[14px] text-foreground/80">
          <span className="grid h-7 w-7 place-items-center rounded-full bg-white/80 text-primary shadow-[inset_0_1px_0_#fff]">
            <Sparkles aria-hidden className="h-4 w-4" />
          </span>
          AI-native engineering, humans in charge
        </span>

        {/* Headline stage: the lens magnifies whatever passes under it */}
        <div
          ref={stageRef}
          className="relative mt-7"
          onPointerMove={(e) => {
            if (e.pointerType !== "mouse") return;
            const r = e.currentTarget.getBoundingClientRect();
            pointer.current = { x: e.clientX - r.left, y: e.clientY - r.top };
          }}
          onPointerLeave={() => (pointer.current = null)}
        >
          <h1 className="text-[clamp(46px,6.9vw,108px)] font-medium leading-[0.96] tracking-[-0.045em] text-foreground">
            Software, Without
            <br />
            the{" "}
            {/* Every word sits in the same grid cell, so the capsule is
                always as wide as the longest one and never clips. */}
            <span className="gl relative inline-grid overflow-hidden rounded-[0.32em] px-[0.22em] pb-[0.06em] align-baseline">
              {ACCENT_WORDS.map((w) => (
                <span key={w} aria-hidden className="invisible col-start-1 row-start-1 italic" style={SERIF}>
                  {w}
                </span>
              ))}
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={ACCENT_WORDS[word]}
                  initial={{ y: "70%", opacity: 0, filter: "blur(8px)" }}
                  animate={{ y: "0%", opacity: 1, filter: "blur(0px)" }}
                  exit={{ y: "-70%", opacity: 0, filter: "blur(8px)" }}
                  transition={{ type: "spring", stiffness: 260, damping: 26 }}
                  className="col-start-1 row-start-1 italic text-primary"
                  style={SERIF}
                >
                  {ACCENT_WORDS[word]}
                </motion.span>
              </AnimatePresence>
            </span>
          </h1>

          <motion.span
            aria-hidden
            className="gl-lens pointer-events-none left-0 top-0 z-10 hidden sm:block"
            style={{ x, y, width: LENS, height: LENS }}
          />
        </div>

        <p className="mt-7 max-w-[34ch] text-[clamp(18px,1.6vw,22px)] leading-snug text-foreground/75">
          A new way to build: ideas turn into systems, and systems turn into products. AI-native
          engineering that ships 4× faster, with humans still in charge.
        </p>

        <div className="mt-9 flex flex-wrap items-center gap-3">
          <Link
            href="#book-a-call"
            className="gl-tint gl-press inline-flex h-14 items-center gap-2 rounded-full px-7 text-[17px] font-medium"
          >
            Book a call with us
            <ArrowRight aria-hidden className="h-5 w-5" />
          </Link>
          <Link
            href="#how"
            className="gl gl-press inline-flex h-14 items-center rounded-full px-7 text-[17px] font-medium text-foreground"
          >
            See how it works
          </Link>
        </div>
      </div>

      {/* Lock-screen stack */}
      <div className="relative mx-auto w-full max-w-[380px] lg:mx-0 lg:justify-self-end">
        <p className="mb-3 text-center text-[13px] font-medium uppercase tracking-[0.16em] text-foreground/55" style={MONO}>
          Your first sprint
        </p>
        <div className="relative h-[230px]" aria-live="off">
          <AnimatePresence initial={false}>
            {[0, 1, 2].map((depth) => {
              const n = NOTES[(note + depth) % NOTES.length]!;
              return (
                <motion.div
                  key={n.title}
                  layout
                  initial={{ opacity: 0, y: -30, scale: 1.04 }}
                  animate={{ opacity: 1 - depth * 0.28, y: depth * 16, scale: 1 - depth * 0.06 }}
                  exit={{ opacity: 0, y: 60, scale: 0.86 }}
                  transition={{ type: "spring", stiffness: 260, damping: 28 }}
                  className="gm absolute inset-x-0 top-0 rounded-[26px] p-4"
                  style={{ zIndex: 3 - depth, transformOrigin: "top center" }}
                >
                  <div className="flex items-start gap-3">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-[12px] bg-[#0e0a1e] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25)]">
                      <span className="text-[15px] font-semibold tracking-tight">TG</span>
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <p className="truncate text-[15px] font-semibold text-foreground">{n.title}</p>
                        <span className="shrink-0 text-[12px] text-foreground/50">{n.step}</span>
                      </div>
                      <p className="mt-0.5 text-[14.5px] leading-snug text-foreground/75">{n.body}</p>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
        {/* page indicator, like the iOS gallery pager */}
        <div className="gl mx-auto mt-2 flex w-fit items-center gap-1.5 rounded-full px-3 py-2">
          {NOTES.map((n, i) => (
            <span
              key={n.title}
              className={`h-1.5 rounded-full bg-foreground/70 transition-all duration-500 ${i === note ? "w-5" : "w-1.5 opacity-40"}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
