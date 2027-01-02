"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useAnimationFrame, useInView, useReducedMotion } from "framer-motion";
import {
  CreditCard,
  Database,
  KeyRound,
  Layers,
  Mail,
  Search,
  Server,
  Smartphone,
  TriangleAlert,
  Zap,
  type LucideIcon,
} from "lucide-react";

import { AngularLogo, AwsLogo, ChatGptLogo, GoogleLogo, NodeJsLogo } from "@/components/problem/brand-logos";
import LogoMark from "@/components/primitives/LogoMark";
import { CountUp, Tilt } from "./Tilt3D";

/* Problem section: frosted cards that each act out their problem
   (tangled tools, a stalled build, a system sprawling out of shape),
   then a glossy brand slab for the way out. */

const ease = [0.16, 1, 0.3, 1] as const;

/* positions in % of the tangle box; links stitch them together */
const TOOLS = [
  { Logo: ChatGptLogo, x: 18, y: 24 },
  { Logo: AngularLogo, x: 52, y: 14 },
  { Logo: NodeJsLogo, x: 84, y: 30 },
  { Logo: AwsLogo, x: 28, y: 76 },
  { Logo: GoogleLogo, x: 70, y: 74 },
] as const;
const LINKS = [
  [0, 1],
  [1, 2],
  [0, 3],
  [3, 4],
  [4, 2],
  [0, 4],
  [1, 3],
  [2, 3],
] as const;

function ToolTangle() {
  const reduce = useReducedMotion();
  return (
    <div
      aria-hidden
      className="relative h-[230px] rounded-[24px] bg-white/40 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),inset_0_-10px_30px_rgba(75,40,255,0.06)] sm:h-[270px]"
    >
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        {LINKS.map(([a, b], i) => (
          <line
            key={i}
            x1={TOOLS[a].x}
            y1={TOOLS[a].y}
            x2={TOOLS[b].x}
            y2={TOOLS[b].y}
            stroke="rgba(75,40,255,0.35)"
            strokeWidth="1.4"
            strokeDasharray="3 3"
            vectorEffect="non-scaling-stroke"
            className="gw-march"
          />
        ))}
      </svg>
      {TOOLS.map(({ Logo, x, y }, i) => (
        <span key={i} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${x}%`, top: `${y}%` }}>
          <motion.span
            className="block rounded-full shadow-[0_5px_0_rgba(176,168,232,0.55),0_16px_24px_-10px_rgba(20,10,70,0.5)]"
            animate={reduce ? undefined : { x: [0, 5, -4, 0], y: [0, -6, 3, 0], rotate: [0, 6, -5, 0] }}
            transition={{ duration: 5 + i * 0.7, repeat: Infinity, ease: "easeInOut" }}
          >
            <Logo />
          </motion.span>
        </span>
      ))}
    </div>
  );
}

/* the build crawls to 60% and stalls there, stripes still turning */
function StalledBar() {
  return (
    <div>
      <div className="flex items-baseline justify-between text-[13px] text-foreground/60">
        <span>Completion</span>
        <span className="font-medium tabular-nums text-foreground">
          <CountUp to={60} suffix="%" duration={3.2} />
        </span>
      </div>
      <div className="mt-2 h-3 overflow-hidden rounded-full bg-foreground/10 shadow-[inset_0_1px_2px_rgba(14,10,30,0.15)]">
        <motion.div
          className="gw-stall h-full rounded-full bg-[linear-gradient(90deg,#bd70f6,#4b28ff)] shadow-[inset_0_1px_0_rgba(255,255,255,0.5)]"
          initial={{ width: "0%" }}
          whileInView={{ width: "60%" }}
          viewport={{ once: true, amount: 0.8 }}
          transition={{ duration: 3.2, ease: [0.3, 0.8, 0.4, 1] }}
        />
      </div>
    </div>
  );
}

/* Scaling: a live service map. It starts as a tidy app, then keeps
   growing services and cross-wired dependencies until warnings pop up,
   and loops. Coordinates live in a 160x100 box that matches the stage's
   aspect ratio, so the SVG links and the HTML tiles line up exactly. */
type Svc = { x: number; y: number; Icon: LucideIcon; c: string };
const SVCS: readonly Svc[] = [
  { x: 80, y: 14, Icon: Smartphone, c: "#4b28ff" },
  { x: 80, y: 50, Icon: Server, c: "#4b28ff" },
  { x: 30, y: 50, Icon: KeyRound, c: "#d8893e" },
  { x: 36, y: 86, Icon: Database, c: "#2a9097" },
  { x: 130, y: 50, Icon: CreditCard, c: "#00a656" },
  { x: 80, y: 86, Icon: Layers, c: "#7a5cf0" },
  { x: 24, y: 14, Icon: Search, c: "#4b7dd0" },
  { x: 136, y: 14, Icon: Mail, c: "#e26a78" },
  { x: 124, y: 86, Icon: Zap, c: "#dc8a12" },
];
const CORE = 4; // services 0..3 are there from the start
const CLEAN = [
  [0, 1], [1, 2], [1, 3], [1, 4], [1, 5], [5, 8], [0, 6], [0, 7],
] as const;
/* cross-wired links, each bowed through a control point */
const MESSY = [
  { a: 6, b: 3, cx: 4, cy: 52 },
  { a: 7, b: 5, cx: 112, cy: 40 },
  { a: 4, b: 2, cx: 80, cy: 70 },
  { a: 8, b: 2, cx: 70, cy: 106 },
  { a: 3, b: 4, cx: 96, cy: 64 },
] as const;
const EXTRA = SVCS.length - CORE;
const LAST = EXTRA + MESSY.length + 3; // hold a few ticks, then start over

function ServiceMap() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.5 });
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (reduce || !inView) return;
    const id = window.setInterval(() => setStep((s) => (s >= LAST ? 0 : s + 1)), 850);
    return () => window.clearInterval(id);
  }, [reduce, inView]);

  const s = reduce ? LAST : step;
  const nodes = CORE + Math.min(s, EXTRA);
  const messy = Math.max(0, Math.min(s - EXTRA, MESSY.length));
  const clean = CLEAN.filter(([a, b]) => a < nodes && b < nodes);
  const warn = new Set<number>(MESSY.slice(0, messy).flatMap((m) => [m.a, m.b]));
  const links = clean.length + messy;

  return (
    <div ref={ref} aria-hidden>
      <div className="mb-3 flex items-center gap-2 text-[12px] font-medium">
        <span className="rounded-full bg-white/70 px-2.5 py-1 text-foreground/70 shadow-[inset_0_0_0_1px_rgba(14,10,30,0.06)]">
          Services <span className="tabular-nums text-foreground">{nodes}</span>
        </span>
        <span className="rounded-full bg-white/70 px-2.5 py-1 text-foreground/70 shadow-[inset_0_0_0_1px_rgba(14,10,30,0.06)]">
          Links <span className="tabular-nums text-foreground">{links}</span>
        </span>
        <AnimatePresence>
          {messy > 0 && (
            <motion.span
              key="warn"
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.6 }}
              className="inline-flex items-center gap-1 rounded-full bg-[#fc5038] px-2.5 py-1 text-white shadow-[0_6px_14px_-6px_rgba(252,80,56,0.9)]"
            >
              <TriangleAlert className="h-3 w-3" strokeWidth={2.4} />
              <span className="tabular-nums">{messy}</span>
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      <div className="relative mx-auto aspect-[16/10] w-full max-w-[360px]">
        <svg viewBox="0 0 160 100" className="absolute inset-0 h-full w-full overflow-visible">
          {clean.map(([a, b]) => {
            const d = `M${SVCS[a].x} ${SVCS[a].y}L${SVCS[b].x} ${SVCS[b].y}`;
            return (
              <g key={`${a}-${b}`}>
                <motion.path
                  d={d}
                  stroke="rgba(75,40,255,0.38)"
                  strokeWidth="1.3"
                  fill="none"
                  initial={reduce ? false : { pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.5, ease }}
                />
                {!reduce && (
                  <circle r="1.7" fill="#4b28ff">
                    <animateMotion dur={`${1.6 + ((a + b) % 3) * 0.4}s`} repeatCount="indefinite" path={d} />
                  </circle>
                )}
              </g>
            );
          })}
          {MESSY.slice(0, messy).map((m) => (
            <motion.path
              key={`m${m.a}-${m.b}`}
              d={`M${SVCS[m.a].x} ${SVCS[m.a].y}Q${m.cx} ${m.cy} ${SVCS[m.b].x} ${SVCS[m.b].y}`}
              stroke="rgba(252,80,56,0.75)"
              strokeWidth="1.3"
              strokeDasharray="3 3"
              fill="none"
              className="gw-march"
              initial={reduce ? false : { pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.6, ease }}
            />
          ))}
        </svg>

        <AnimatePresence>
          {SVCS.slice(0, nodes).map(({ x, y, Icon, c }, i) => (
            <motion.span
              key={i}
              className="absolute"
              style={{ left: `${(x / 160) * 100}%`, top: `${y}%`, x: "-50%", y: "-50%" }}
              initial={reduce ? false : { scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0, transition: { duration: 0.25 } }}
              transition={{ type: "spring", stiffness: 420, damping: 18 }}
            >
              <span className="gw-tile grid h-9 w-9 place-items-center rounded-[11px] sm:h-10 sm:w-10">
                <Icon className="h-[18px] w-[18px]" style={{ color: c }} strokeWidth={2.1} />
              </span>
              {warn.has(i) && (
                <span className="absolute -right-1.5 -top-1.5 grid h-4 w-4 place-items-center">
                  {!reduce && <span className="absolute inset-0 animate-ping rounded-full bg-[#fc5038]/60" />}
                  <span className="relative grid h-4 w-4 place-items-center rounded-full bg-[#fc5038] text-[10px] font-bold leading-none text-white ring-2 ring-white">
                    !
                  </span>
                </span>
              )}
            </motion.span>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}

/* 3D chevrons: solid, extruded, lighting up one after another */
function Chevrons() {
  const reduce = useReducedMotion();
  return (
    <span aria-hidden className="inline-flex items-center gap-[0.04em]">
      {Array.from({ length: 4 }).map((_, i) => (
        <motion.svg
          key={i}
          viewBox="0 0 24 32"
          className="h-[0.42em] w-auto [filter:drop-shadow(0_3px_0_#2a10a8)_drop-shadow(0_10px_12px_rgba(20,6,90,0.35))]"
          initial={{ opacity: 0.35 }}
          animate={reduce ? { opacity: 0.85 } : { opacity: [0.3, 1, 0.3], x: [0, 8, 0] }}
          transition={{ duration: 1.1, repeat: Infinity, delay: i * 0.13, ease: "easeInOut" }}
        >
          <path d="M5 4 19 16 5 28" fill="none" stroke="#fff" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" />
        </motion.svg>
      ))}
    </span>
  );
}

/* The way out: the same tools from the tangle, now riding two tidy
   orbits around TGlobal. Positions are computed per frame so tiles pass
   in front of and behind the core, which sells the depth. */
const ORBITERS = [
  { Logo: ChatGptLogo, ring: 0, phase: 0 },
  { Logo: AngularLogo, ring: 0, phase: 2.1 },
  { Logo: NodeJsLogo, ring: 0, phase: 4.2 },
  { Logo: AwsLogo, ring: 1, phase: 1 },
  { Logo: GoogleLogo, ring: 1, phase: 4.1 },
] as const;
const RINGS = [
  { rx: 44, ry: 17, speed: 0.38 },
  { rx: 30, ry: 11, speed: -0.55 },
] as const;

function placeOrbiters(els: (HTMLSpanElement | null)[], t: number) {
  ORBITERS.forEach((o, i) => {
    const el = els[i];
    if (!el) return;
    const r = RINGS[o.ring];
    const a = o.phase + t * r.speed;
    const depth = Math.sin(a); // -1 behind the core, +1 in front
    const k = 0.62 + 0.3 * ((depth + 1) / 2);
    el.style.left = `${50 + r.rx * Math.cos(a)}%`;
    el.style.top = `${50 + r.ry * depth}%`;
    el.style.transform = `translate(-50%,-50%) scale(${k.toFixed(3)})`;
    el.style.zIndex = depth > 0 ? "30" : "10";
    el.style.opacity = (0.55 + 0.45 * ((depth + 1) / 2)).toFixed(2);
  });
}

function Orbit() {
  const reduce = useReducedMotion();
  const refs = useRef<(HTMLSpanElement | null)[]>([]);

  useAnimationFrame((t) => {
    if (!reduce) placeOrbiters(refs.current, t / 1000);
  });
  useEffect(() => {
    placeOrbiters(refs.current, 0);
  }, []);

  return (
    <div aria-hidden className="relative h-[230px] w-full -rotate-[8deg] sm:h-[260px]">
      {/* orbit rings */}
      {RINGS.map((r, i) => (
        <span
          key={i}
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-[50%] border border-white/35 shadow-[0_0_24px_rgba(255,255,255,0.15)]"
          style={{ width: `${r.rx * 2}%`, height: `${r.ry * 2}%` }}
        />
      ))}

      {/* glass core with the real mark */}
      <span className="absolute left-1/2 top-1/2 z-20 grid h-[92px] w-[92px] -translate-x-1/2 -translate-y-1/2 rotate-[8deg] place-items-center rounded-full bg-[radial-gradient(circle_at_32%_26%,#ffffff_0%,#efeaff_45%,#c9bcff_100%)] text-primary shadow-[inset_0_-8px_18px_rgba(75,40,255,0.35),inset_0_2px_0_#fff,0_18px_40px_-10px_rgba(20,6,90,0.7)] sm:h-[108px] sm:w-[108px]">
        {!reduce && <span className="absolute inset-[-14px] animate-ping rounded-full border-2 border-white/40 [animation-duration:2.4s]" />}
        <LogoMark size={40} showWord={false} />
      </span>

      {ORBITERS.map(({ Logo }, i) => (
        <span
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          className="absolute left-1/2 top-1/2 will-change-transform"
        >
          <span className="block rotate-[8deg] rounded-full shadow-[0_5px_0_rgba(40,14,160,0.45),0_16px_22px_-8px_rgba(20,6,90,0.7)]">
            <Logo />
          </span>
        </span>
      ))}
    </div>
  );
}

/* light streaks whipping across the slab */
const STREAKS = [
  { top: "18%", w: "28%", dur: "2.6s", delay: "0s" },
  { top: "34%", w: "18%", dur: "1.9s", delay: "0.8s" },
  { top: "58%", w: "34%", dur: "3.1s", delay: "0.3s" },
  { top: "74%", w: "22%", dur: "2.2s", delay: "1.4s" },
  { top: "88%", w: "16%", dur: "1.7s", delay: "0.5s" },
] as const;

export default function ProblemGlass() {
  return (
    <section id="problem" className="relative z-10 mx-auto w-full max-w-[1320px] scroll-mt-28 px-5 py-16 sm:px-8 lg:py-24">
      <div className="grid gap-6 lg:grid-cols-[1fr_1fr] lg:items-end">
        <div>
          <p className="text-[15px] font-semibold text-primary">Problem with development currently</p>
          <h2 className="mt-3 text-[clamp(38px,5.4vw,76px)] font-medium leading-[0.98] tracking-[-0.04em] text-foreground">
            Building Software Is Still Too Slow
          </h2>
        </div>
        <p className="max-w-[40ch] text-[clamp(17px,1.4vw,20px)] leading-snug text-foreground/70 lg:justify-self-end">
          Despite better tools, teams still struggle to ship fast and scale efficiently.
        </p>
      </div>

      <div className="mt-10 grid gap-4 sm:gap-5 md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr]">
        <Tilt className="gm flex flex-col justify-between gap-8 rounded-[32px] p-6 sm:p-7 lg:row-span-2" max={5}>
          <div>
            <h3 className="text-[clamp(22px,2.2vw,30px)] font-medium leading-tight tracking-[-0.02em] text-foreground">
              Too many tools, not enough clarity
            </h3>
            <p className="mt-2 max-w-[38ch] text-[15.5px] leading-snug text-foreground/65">
              Building software today means stitching together dozens of tools: design, development,
              testing, deployment.
            </p>
          </div>
          <ToolTangle />
        </Tilt>

        <Tilt className="gm flex flex-col justify-between gap-6 rounded-[32px] p-6 sm:p-7">
          <div>
            <h3 className="text-[22px] font-medium leading-tight tracking-[-0.02em] text-foreground">
              Development cycles take months
            </h3>
            <p className="mt-2 text-[15px] leading-snug text-foreground/65">
              From writing code to testing and deployment, most of the process is still manual.
            </p>
          </div>
          <StalledBar />
        </Tilt>

        <Tilt className="gm flex flex-col justify-between gap-4 rounded-[32px] p-6 sm:p-7">
          <div>
            <h3 className="text-[22px] font-medium leading-tight tracking-[-0.02em] text-foreground">
              Scaling introduces complexity
            </h3>
            <p className="mt-2 text-[15px] leading-snug text-foreground/65">
              As systems evolve, they become harder to maintain.
            </p>
          </div>
          <ServiceMap />
        </Tilt>

        <Tilt
          className="gw-slab-tint grid items-center gap-2 overflow-hidden rounded-[32px] p-6 sm:p-8 md:col-span-2 md:grid-cols-[1fr_1.15fr]"
          max={5}
        >
          {STREAKS.map((st, i) => (
            <span
              key={i}
              aria-hidden
              className="gw-streak"
              style={{ top: st.top, width: st.w, ["--dur" as string]: st.dur, animationDelay: st.delay }}
            />
          ))}
          <div className="relative z-10">
            <h3 className="text-[22px] font-medium tracking-[-0.02em] sm:text-[26px]">Enters TGlobal</h3>
            <p
              className="num-3d mt-6 flex items-center gap-3 text-[clamp(72px,9vw,132px)] font-medium leading-none tracking-[-0.05em]"
              style={{ ["--d1" as string]: "#d9d2ff", ["--d2" as string]: "#2a10a8" }}
            >
              <CountUp to={4} suffix="X" duration={1} />
              <Chevrons />
            </p>
            <p className="mt-6 max-w-[30ch] text-[16px] leading-snug text-white/80">
              Full features moving from blank repo to staging in days, not months.
            </p>
          </div>
          <Orbit />
        </Tilt>
      </div>
    </section>
  );
}
