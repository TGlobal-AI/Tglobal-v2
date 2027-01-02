"use client";

import { motion, useReducedMotion } from "framer-motion";

import { AngularLogo, AwsLogo, ChatGptLogo, GoogleLogo, NodeJsLogo } from "@/components/problem/brand-logos";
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

/* a system that keeps growing nodes and tangling its links */
const NODES = [
  { x: 50, y: 14 },
  { x: 24, y: 46 },
  { x: 50, y: 46 },
  { x: 76, y: 46 },
  { x: 12, y: 82 },
  { x: 34, y: 82 },
  { x: 56, y: 82 },
  { x: 78, y: 82 },
  { x: 92, y: 66 },
] as const;
const EDGES = [
  [0, 1, false],
  [0, 2, false],
  [0, 3, false],
  [1, 4, false],
  [1, 5, false],
  [2, 6, false],
  [3, 7, false],
  [3, 8, false],
  [5, 7, true],
  [4, 6, true],
  [8, 1, true],
  [6, 3, true],
] as const;

function Sprawl() {
  const reduce = useReducedMotion();
  return (
    <svg aria-hidden viewBox="0 0 100 100" className="mx-auto h-32 w-full max-w-[260px] overflow-visible">
      {EDGES.map(([a, b, messy], i) => (
        <motion.line
          key={i}
          x1={NODES[a].x}
          y1={NODES[a].y}
          x2={NODES[b].x}
          y2={NODES[b].y}
          stroke={messy ? "rgba(252,80,56,0.6)" : "rgba(75,40,255,0.4)"}
          strokeWidth="1.2"
          strokeDasharray={messy ? "2 2" : undefined}
          initial={reduce ? false : { pathLength: 0, opacity: 0 }}
          whileInView={{ pathLength: 1, opacity: 1 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ delay: 0.3 + i * 0.22, duration: 0.6, ease }}
        />
      ))}
      {NODES.map((n, i) => (
        <motion.rect
          key={i}
          x={n.x - 5}
          y={n.y - 4}
          width="10"
          height="8"
          rx="2.5"
          fill="#fff"
          stroke="rgba(75,40,255,0.5)"
          strokeWidth="1"
          style={{ filter: "drop-shadow(0 2px 2px rgba(20,10,70,0.25))", transformBox: "fill-box", transformOrigin: "center" }}
          initial={reduce ? false : { scale: 0, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ type: "spring", stiffness: 380, damping: 16, delay: 0.1 + i * 0.2 }}
        />
      ))}
    </svg>
  );
}

/* chevrons that light up one after another, racing to the right */
function Chevrons() {
  const reduce = useReducedMotion();
  return (
    <span aria-hidden className="inline-flex">
      {Array.from({ length: 5 }).map((_, i) => (
        <motion.span
          key={i}
          className="inline-block"
          initial={{ opacity: 0.35 }}
          animate={reduce ? { opacity: 0.7 } : { opacity: [0.3, 1, 0.3], x: [0, 6, 0] }}
          transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.14, ease: "easeInOut" }}
        >
          &gt;
        </motion.span>
      ))}
    </span>
  );
}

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
          <Sprawl />
        </Tilt>

        <Tilt className="gw-slab-tint flex flex-col justify-between gap-6 overflow-hidden rounded-[32px] p-6 sm:p-8 md:col-span-2" max={5}>
          <h3 className="relative text-[22px] font-medium tracking-[-0.02em]">Enters TGlobal</h3>
          <p
            className="num-3d relative flex items-center gap-4 text-[clamp(64px,8vw,120px)] font-medium leading-none tracking-[-0.05em]"
            style={{ ["--d1" as string]: "#d9d2ff", ["--d2" as string]: "#2a10a8" }}
          >
            <CountUp to={4} suffix="X" duration={1} />
            <span className="text-[0.7em] text-white/90">
              <Chevrons />
            </span>
          </p>
        </Tilt>
      </div>
    </section>
  );
}
