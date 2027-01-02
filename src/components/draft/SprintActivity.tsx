"use client";

import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { Check } from "lucide-react";

import LogoMark from "@/components/primitives/LogoMark";

/* "Your first sprint" as an iOS Live Activity: a clear glass card, lined
   like the hero backdrop, that
   walks through the sprint, word for word from the Services timings.
   Tilts in 3D towards the pointer and catches the light as it moves. */
const STEPS = [
  { title: "Product Discovery", time: "24 hours", note: "Discovery Completed within 24 hours of contact." },
  { title: "Demo Prototype", time: "36 hours", note: "Demo of the product is sent in 36 hours" },
  { title: "PRD Creation", time: "48 hours", note: "PRD shared and reviewed in 48 hours" },
  { title: "AI-Assisted Engineering", time: "5 days", note: "First feature live within 5 days" },
  { title: "QA & Launch", time: "12 hours", note: "Coverage report delivered within 12 hours of cut." },
] as const;

const TICK = 2400;

export default function SprintActivity() {
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);
  const inView = useRef(true);
  const cardRef = useRef<HTMLDivElement>(null);

  /* advance through the sprint while the card is on screen */
  useEffect(() => {
    const el = cardRef.current;
    const io = new IntersectionObserver(([e]) => (inView.current = !!e?.isIntersecting));
    if (el) io.observe(el);
    if (reduce) return () => io.disconnect();
    const id = setInterval(() => {
      if (inView.current) setStep((s) => (s + 1) % (STEPS.length + 1));
    }, TICK);
    return () => {
      clearInterval(id);
      io.disconnect();
    };
  }, [reduce]);

  /* 3D tilt + moving highlight */
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const rx = useSpring(useTransform(py, [0, 1], [9, -5]), { stiffness: 140, damping: 18 });
  const ry = useSpring(useTransform(px, [0, 1], [-14, 6]), { stiffness: 140, damping: 18 });
  const gx = useTransform(px, (v) => `${v * 100}%`);
  const gy = useTransform(py, (v) => `${v * 100}%`);
  const sheen = useMotionTemplate`radial-gradient(360px circle at ${gx} ${gy}, rgba(255,255,255,0.7), transparent 60%)`;

  const done = Math.min(step, STEPS.length);
  const current = STEPS[Math.min(step, STEPS.length - 1)]!;
  const finished = step >= STEPS.length;

  return (
    <div className="relative mx-auto w-full max-w-[440px] [perspective:1200px] lg:mx-0 lg:justify-self-end">

      <motion.div
        ref={cardRef}
        onPointerMove={(e) => {
          if (reduce || e.pointerType !== "mouse") return;
          const r = e.currentTarget.getBoundingClientRect();
          px.set((e.clientX - r.left) / r.width);
          py.set((e.clientY - r.top) / r.height);
        }}
        onPointerLeave={() => {
          px.set(0.5);
          py.set(0.5);
        }}
        style={reduce ? undefined : { rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}
        className="relative isolate overflow-hidden rounded-[34px] bg-[linear-gradient(160deg,rgba(216,232,255,0.9)_0%,rgba(236,240,255,0.82)_45%,rgba(238,230,255,0.8)_100%)] p-5 text-foreground shadow-[inset_0_1px_0_#fff,inset_0_0_0_1px_rgba(255,255,255,0.8),0_1px_2px_rgba(14,10,30,0.06),0_40px_80px_-34px_rgba(14,10,30,0.4)] backdrop-blur-[24px] backdrop-saturate-150 sm:p-6"
      >
        {/* same dot grid and reeded lines as the hero backdrop, plus
            light that follows the pointer */}
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -left-16 -top-16 h-56 w-56 rounded-full bg-[#5b8cff] opacity-35 blur-[60px]" />
          <div className="absolute -bottom-20 -right-10 h-52 w-52 rounded-full bg-[#7ab8ff] opacity-30 blur-[60px]" />
          <div className="gw-hero-dots opacity-80" />
          <div className="gw-hero-reeds is-blue [background-size:58px_100%,58px_100%]" />
        </div>
        <motion.div aria-hidden className="pointer-events-none absolute inset-0 -z-10" style={{ background: sheen }} />

        {/* header */}
        <div className="relative flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-[13px] bg-white text-foreground shadow-[inset_0_0_0_1px_rgba(14,10,30,0.06),0_8px_18px_-10px_rgba(14,10,30,0.45)]">
            <LogoMark size={22} showWord={false} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[15px] font-semibold">Your first sprint</p>
            <p className="text-[12.5px] text-foreground/50">tglobal</p>
          </div>
          <span className="flex items-center gap-1.5 rounded-full bg-[#00a656]/10 px-2.5 py-1 text-[12px] font-semibold text-[#00a656]">
            <span className="relative flex h-2 w-2">
              <span className="absolute inset-0 animate-ping rounded-full bg-[#00a656] opacity-50 motion-reduce:animate-none" />
              <span className="relative h-2 w-2 rounded-full bg-[#00a656]" />
            </span>
            Live
          </span>
        </div>

        {/* current step, big */}
        <div className="relative mt-5 h-[74px]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={finished ? "done" : current.title}
              initial={{ opacity: 0, y: 12, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -10, filter: "blur(6px)" }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              <p className="text-[12.5px] font-medium text-foreground/50">
                {finished ? "Sprint complete" : `Step ${step + 1} of ${STEPS.length}`}
              </p>
              <p className="mt-1 line-clamp-2 text-[18px] font-medium leading-snug tracking-[-0.01em]">
                {finished ? "Ready to launch" : current.note}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* segmented progress, like a Live Activity bar */}
        <div className="relative mt-3 flex gap-1.5">
          {STEPS.map((s, i) => (
            <span key={s.title} className="h-1.5 flex-1 overflow-hidden rounded-full bg-foreground/10">
              <motion.span
                className="block h-full rounded-full bg-primary"
                initial={false}
                animate={{ width: i < done ? "100%" : i === done ? "45%" : "0%" }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              />
            </span>
          ))}
        </div>

        {/* step list */}
        <ul className="relative mt-5 space-y-1">
          {STEPS.map((s, i) => {
            const isDone = i < done;
            const isNow = i === done;
            return (
              <li
                key={s.title}
                className={`flex items-center gap-3 rounded-[14px] px-2.5 py-2 transition-colors duration-500 ${isNow ? "bg-white shadow-[0_6px_16px_-12px_rgba(14,10,30,0.5)]" : ""}`}
              >
                <span
                  className={`grid h-6 w-6 shrink-0 place-items-center rounded-full transition-colors duration-500 ${
                    isDone ? "bg-[#00a656] text-white" : isNow ? "border-2 border-primary" : "border-2 border-foreground/15"
                  }`}
                >
                  {isDone ? (
                    <Check aria-hidden className="h-3.5 w-3.5" strokeWidth={3} />
                  ) : isNow && !reduce ? (
                    <motion.span
                      className="block h-2 w-2 rounded-full bg-primary"
                      animate={{ scale: [1, 1.5, 1], opacity: [1, 0.6, 1] }}
                      transition={{ duration: 1.2, repeat: Infinity }}
                    />
                  ) : null}
                </span>
                <span className={`flex-1 truncate text-[14.5px] ${isDone || isNow ? "text-foreground" : "text-foreground/45"}`}>
                  {s.title}
                </span>
                <span className={`text-[13px] tabular-nums ${isNow ? "font-medium text-primary" : "text-foreground/45"}`}>{s.time}</span>
              </li>
            );
          })}
        </ul>
      </motion.div>
    </div>
  );
}
