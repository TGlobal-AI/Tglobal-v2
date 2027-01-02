"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Star } from "lucide-react";

import { CountUp, Tilt } from "./Tilt3D";

/* Stats as an iOS home-screen widget stack: small, medium and wide
   widgets on one grid, same words as the live Stats section. Each one
   tilts in 3D and carries a small live chart. */

const FLAGS = [
  { src: "/flags/1.svg", alt: "United States" },
  { src: "/flags/2.svg", alt: "England" },
  { src: "/flags/3.svg", alt: "United Kingdom" },
  { src: "/flags/4.svg", alt: "Canada" },
  { src: "/flags/5.svg", alt: "South Africa" },
  { src: "/flags/6.svg", alt: "Brazil" },
  { src: "/flags/7.svg", alt: "Germany" },
  { src: "/flags/8.svg", alt: "Bangladesh" },
] as const;

/* The tools we build with, drawn like app icons on a home screen.
   Logos are self-hosted (CSP); the two /integrations files carry their
   own round plate, so they are scaled up to clip it. */
const TOOLS = [
  { src: "/tools/claude.svg", name: "Claude" },
  { src: "/tools/cursor.svg", name: "Cursor" },
  { src: "/tools/githubcopilot.svg", name: "Copilot" },
  { src: "/tools/googlegemini.svg", name: "Gemini" },
  { src: "/tools/n8n.svg", name: "n8n" },
  { src: "/integrations/2.svg", name: "Figma", plate: true },
  { src: "/tools/linear.svg", name: "Linear" },
  { src: "/tools/supabase.svg", name: "Supabase" },
  { src: "/tools/vercel.svg", name: "Vercel" },
  { src: "/integrations/3.svg", name: "AWS", plate: true },
] as const;

const TONES = {
  violet: { color: "#4b28ff", d1: "#3516d6", d2: "#2a10a8" },
  coral: { color: "#fc5038", d1: "#d9381f", d2: "#a82815" },
  green: { color: "#00a656", d1: "#008745", d2: "#006532" },
} as const;

function Big({ children, tone }: { children: React.ReactNode; tone: keyof typeof TONES }) {
  const t = TONES[tone];
  return (
    <p
      className="num-3d text-[40px] font-medium leading-none tracking-[-0.05em] sm:text-[clamp(52px,6vw,84px)]"
      style={{ color: t.color, ["--d1" as string]: t.d1, ["--d2" as string]: t.d2 }}
    >
      {children}
    </p>
  );
}

const CARD = "gm flex rounded-[32px]";
const ease = [0.16, 1, 0.3, 1] as const;

/* +270%: bars that grow taller as efficiency compounds */
function GrowthBars() {
  const h = [18, 26, 34, 48, 66, 92];
  return (
    <div aria-hidden className="flex h-10 items-end gap-1.5 sm:h-16">
      {h.map((v, i) => (
        <motion.span
          key={i}
          className="w-full rounded-t-[6px] bg-[linear-gradient(180deg,#8b6bff,#4b28ff)] shadow-[inset_0_1px_0_rgba(255,255,255,0.5)]"
          initial={{ height: "8%" }}
          whileInView={{ height: `${v}%` }}
          viewport={{ once: true, amount: 0.8 }}
          transition={{ delay: 0.2 + i * 0.09, duration: 0.9, ease }}
        />
      ))}
    </div>
  );
}

/* 4X: the same job, one bar four times quicker than the other */
function SpeedRace() {
  const reduce = useReducedMotion();
  return (
    <div aria-hidden className="space-y-2">
      {[
        { label: "Typical", dur: 4, bg: "bg-foreground/25" },
        { label: "TGlobal", dur: 1, bg: "bg-[linear-gradient(90deg,#ff9a7a,#fc5038)]" },
      ].map((r) => (
        <div key={r.label} className="flex items-center gap-2">
          <span className="w-12 text-[10.5px] font-medium text-foreground/55 sm:w-14 sm:text-[11.5px]">{r.label}</span>
          <span className="h-2 flex-1 overflow-hidden rounded-full bg-foreground/10">
            <motion.span
              className={`block h-full rounded-full ${r.bg}`}
              initial={{ width: reduce ? "100%" : "0%" }}
              whileInView={{ width: "100%" }}
              viewport={{ amount: 0.6 }}
              transition={
                reduce
                  ? { duration: 0 }
                  : { duration: r.dur, ease: "linear", repeat: Infinity, repeatDelay: 1.6 + (4 - r.dur) }
              }
            />
          </span>
        </div>
      ))}
    </div>
  );
}

/* 98%: a ring that fills as the number counts up */
function Ring() {
  const R = 26;
  const C = 2 * Math.PI * R;
  return (
    <svg aria-hidden viewBox="0 0 64 64" className="absolute right-5 top-5 hidden h-16 w-16 -rotate-90 sm:block">
      <circle cx="32" cy="32" r={R} fill="none" stroke="rgba(0,166,86,0.15)" strokeWidth="7" />
      <motion.circle
        cx="32"
        cy="32"
        r={R}
        fill="none"
        stroke="#00a656"
        strokeWidth="7"
        strokeLinecap="round"
        strokeDasharray={C}
        initial={{ strokeDashoffset: C }}
        whileInView={{ strokeDashoffset: C * 0.02 }}
        viewport={{ once: true, amount: 0.8 }}
        transition={{ duration: 1.6, ease }}
      />
    </svg>
  );
}

/* Worldwide: a wireframe globe turning slowly, with three lit regions */
function Globe() {
  const reduce = useReducedMotion();
  const R = 60;
  const steps = 13;
  const meridians = [0, 1, 2, 3, 4, 5].map((i) => {
    const phase = (i * Math.PI) / 6;
    return Array.from({ length: steps }, (_, k) => Math.abs(Math.cos(phase + (k * Math.PI) / (steps - 1))) * R);
  });
  return (
    <svg aria-hidden viewBox="-70 -70 140 140" className="h-32 w-32 drop-shadow-[0_18px_24px_rgba(20,10,70,0.25)] sm:h-40 sm:w-40">
      <defs>
        <radialGradient id="globe-fill" cx="35%" cy="30%" r="80%">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.55" stopColor="#dfe8ff" />
          <stop offset="1" stopColor="#a9b8ff" />
        </radialGradient>
      </defs>
      <circle r={R} fill="url(#globe-fill)" stroke="rgba(75,40,255,0.35)" strokeWidth="1" />
      {[-40, -20, 0, 20, 40].map((y) => (
        <ellipse
          key={y}
          cx="0"
          cy={y}
          rx={Math.sqrt(R * R - y * y)}
          ry={Math.max(2, 9 - Math.abs(y) / 6)}
          fill="none"
          stroke="rgba(75,40,255,0.22)"
          strokeWidth="0.8"
        />
      ))}
      {meridians.map((rx, i) => (
        <motion.ellipse
          key={i}
          cx="0"
          cy="0"
          ry={R}
          fill="none"
          stroke="rgba(75,40,255,0.35)"
          strokeWidth="0.8"
          initial={{ rx: rx[0] }}
          animate={reduce ? { rx: rx[0] } : { rx }}
          transition={{ duration: 16, ease: "linear", repeat: Infinity }}
        />
      ))}
      {[
        [-30, -14],
        [8, -26],
        [34, -4],
      ].map(([x, y], i) => (
        <g key={i}>
          {!reduce && (
            <motion.circle
              cx={x}
              cy={y}
              r="4"
              fill="#4b28ff"
              initial={{ opacity: 0.5, scale: 1 }}
              animate={{ opacity: 0, scale: 3 }}
              transition={{ duration: 2, repeat: Infinity, delay: i * 0.6 }}
              style={{ transformOrigin: `${x}px ${y}px` }}
            />
          )}
          <circle cx={x} cy={y} r="3.2" fill="#4b28ff" stroke="#fff" strokeWidth="1.2" />
        </g>
      ))}
    </svg>
  );
}

export default function WidgetsGlass() {
  const reduce = useReducedMotion();

  return (
    <section aria-labelledby="results" className="relative z-10 mx-auto w-full max-w-[1320px] px-5 py-16 sm:px-8 lg:py-24">
      <h2 id="results" className="mb-6 text-[15px] font-semibold text-primary">
        Results that speak
      </h2>

      <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
        {/* small */}
        <Tilt className={`${CARD} aspect-square flex-col justify-between gap-3 p-5 sm:p-6`}>
          <Big tone="violet">
            <CountUp to={270} prefix="+" suffix="%" />
          </Big>
          <GrowthBars />
          <div>
            <h3 className="text-[17px] font-semibold text-foreground">Increase in efficiency</h3>
            <p className="mt-1 hidden text-[14px] leading-snug text-foreground/65 sm:block">
              With our AI driven software development process, the efficiency of work increases
            </p>
          </div>
        </Tilt>

        {/* small */}
        <Tilt className={`${CARD} aspect-square flex-col justify-between gap-3 p-5 sm:p-6`}>
          <Big tone="coral">
            <CountUp to={4} suffix="X" duration={1.1} />
          </Big>
          <SpeedRace />
          <div>
            <h3 className="text-[17px] font-semibold text-foreground">Faster Development Time</h3>
            <p className="mt-1 hidden text-[14px] leading-snug text-foreground/65 sm:block">
              With us you can start your business on time.
            </p>
          </div>
        </Tilt>

        {/* medium */}
        <Tilt className={`${CARD} col-span-2 flex-col justify-between gap-6 p-6 sm:p-7`} max={5}>
          <ul className="grid grid-cols-5 gap-x-2 gap-y-4">
            {TOOLS.map((t, i) => (
              <motion.li
                key={t.name}
                className="flex flex-col items-center gap-1.5"
                animate={reduce ? undefined : { y: [0, -5, 0] }}
                transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut", delay: (i % 5) * 0.25 + Math.floor(i / 5) * 0.6 }}
              >
                <span className="gw-tile grid h-12 w-12 place-items-center overflow-hidden rounded-[14px] transition-transform duration-300 hover:-translate-y-1 hover:scale-110 sm:h-14 sm:w-14 sm:rounded-[16px]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={t.src}
                    alt=""
                    width={28}
                    height={28}
                    className={"plate" in t ? "h-full w-full scale-[1.35]" : "h-6 w-6 sm:h-7 sm:w-7"}
                  />
                </span>
                <span className="text-[11px] font-medium text-foreground/70 sm:text-[12px]">{t.name}</span>
              </motion.li>
            ))}
          </ul>
          <div>
            <h3 className="text-[clamp(22px,2.2vw,30px)] font-medium leading-tight tracking-[-0.02em] text-foreground">
              Seamless Workflow Integration
            </h3>
            <p className="mt-1.5 max-w-[40ch] text-[15px] leading-snug text-foreground/65">
              From Design to Delivery. We keep things clean, fast, and collaborative.
            </p>
          </div>
        </Tilt>

        {/* small */}
        <Tilt className={`${CARD} aspect-square flex-col justify-between p-5 sm:p-6`}>
          <Ring />
          <div>
            <Big tone="green">
              <CountUp to={98} suffix="%" />
            </Big>
            <span className="mt-3 flex gap-0.5 text-[#f5b400]" aria-label="Five stars">
              {Array.from({ length: 5 }).map((_, i) => (
                <motion.span
                  key={i}
                  initial={reduce ? false : { scale: 0, rotate: -40 }}
                  whileInView={{ scale: 1, rotate: 0 }}
                  viewport={{ once: true }}
                  transition={{ type: "spring", stiffness: 420, damping: 14, delay: 0.5 + i * 0.12 }}
                >
                  <Star aria-hidden className="h-4 w-4 fill-current drop-shadow-[0_2px_2px_rgba(180,120,0,0.4)]" />
                </motion.span>
              ))}
            </span>
          </div>
          <div>
            <h3 className="text-[17px] font-semibold text-foreground">Client Satisfaction</h3>
            <p className="mt-1 hidden text-[14px] leading-snug text-foreground/65 sm:block">
              Rated 5-stars across all platforms. We deliver exactly what your business needs.
            </p>
          </div>
        </Tilt>

        {/* wide */}
        <Tilt className={`${CARD} col-span-2 items-center justify-between gap-6 p-6 sm:p-7 lg:col-span-3`} max={4}>
          <div className="flex h-full flex-col justify-between gap-6">
            <div className="flex flex-wrap items-center">
              {FLAGS.map((f, i) => (
                <motion.img
                  key={f.alt}
                  src={f.src}
                  alt={f.alt}
                  width={52}
                  height={52}
                  className="-ml-2 h-11 w-11 rounded-full shadow-[0_8px_14px_-8px_rgba(20,10,70,0.6)] ring-[3px] ring-white/90 first:ml-0 sm:h-[52px] sm:w-[52px]"
                  style={{ zIndex: FLAGS.length - i }}
                  animate={reduce ? undefined : { y: [0, -6, 0] }}
                  transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut", delay: i * 0.15 }}
                />
              ))}
            </div>
            <div>
              <h3 className="text-[clamp(22px,2.2vw,30px)] font-medium leading-tight tracking-[-0.02em] text-foreground">
                Worldwide development
              </h3>
              <p className="mt-1.5 max-w-[46ch] text-[15px] leading-snug text-foreground/65">
                We collaborate with startups and businesses across the US, Europe, and Asia.
              </p>
            </div>
          </div>
          <div className="hidden shrink-0 sm:block">
            <Globe />
          </div>
        </Tilt>
      </div>
    </section>
  );
}
