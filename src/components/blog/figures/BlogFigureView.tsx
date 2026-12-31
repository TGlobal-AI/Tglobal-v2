"use client";

import { motion, useTransform, type MotionValue } from "framer-motion";
import { useRef, type ReactNode } from "react";

import { AnimateIn, NumberTicker } from "@/components/primitives";

import type { BlogFigure, StatsFigure, StepsFigure, TimelineFigure } from "@/lib/blogFigures";
import { threshold, useReadProgress } from "./useReadProgress";
import { Compare, Visual } from "./VisualFigures";

/* The ```viz figure types a post can use (see src/lib/blogFigures.ts).
 * Every word is DOM text rendered on the server (DESIGN.md §VIII.2); the
 * motion only changes emphasis, never creates content. */

const DIM = 0.34;

function Frame({
  figure,
  children,
  progressRef,
}: {
  figure: BlogFigure;
  children: ReactNode;
  progressRef: React.RefObject<HTMLElement | null>;
}) {
  return (
    <figure ref={progressRef as React.RefObject<HTMLElement>} className="blog-fig">
      {figure.title ? <p className="blog-fig-title">{figure.title}</p> : null}
      {children}
      {figure.caption ? <figcaption className="blog-fig-caption">{figure.caption}</figcaption> : null}
    </figure>
  );
}

/* ── timeline: grouped cells (e.g. Week one / Week two × Mon–Fri) that
      light in order, with a rail filling underneath each group. ── */

function TimelineCell({
  progress,
  at,
  label,
  text,
}: {
  progress: MotionValue<number>;
  at: number;
  label: string;
  text: string;
}) {
  const opacity = useTransform(progress, [at - 0.06, at], [DIM, 1]);
  const ink = useTransform(progress, [at - 0.06, at], ["rgba(75,40,255,0)", "rgba(75,40,255,1)"]);
  const lift = useTransform(progress, [at - 0.06, at], [
    "0 0 0 0 rgba(75,40,255,0)",
    "0 14px 30px -18px rgba(75,40,255,0.45)",
  ]);
  return (
    <motion.li
      className="relative flex flex-col gap-1.5 overflow-hidden rounded-[16px] border border-border/60 bg-white px-3.5 pb-3.5 pt-3.5"
      style={{ opacity, boxShadow: lift }}
    >
      <motion.span aria-hidden className="absolute inset-x-0 top-0 h-[3px]" style={{ backgroundColor: ink }} />
      <span className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-primary">{label}</span>
      <span className="text-[14px] leading-snug text-foreground">{text}</span>
    </motion.li>
  );
}

function GroupRail({ progress, from, to }: { progress: MotionValue<number>; from: number; to: number }) {
  const scaleX = useTransform(progress, [from, to], [0, 1]);
  return (
    <span aria-hidden className="relative block h-[3px] flex-1 overflow-hidden rounded-full bg-primary/10">
      <motion.span
        className="absolute inset-0 origin-left rounded-full bg-gradient-to-r from-[#bd70f6] to-[#4b28ff]"
        style={{ scaleX }}
      />
    </span>
  );
}

function Timeline({ figure }: { figure: TimelineFigure }) {
  const ref = useRef<HTMLElement>(null);
  const progress = useReadProgress(ref);
  const total = figure.groups.reduce((n, g) => n + g.items.length, 0);
  let index = 0;
  return (
    <Frame figure={figure} progressRef={ref}>
      <div className="flex flex-col gap-6">
        {figure.groups.map((group) => {
          const first = threshold(index, total);
          const cells = group.items.map((item) => {
            const at = threshold(index++, total);
            return <TimelineCell key={`${group.label}-${item.label}`} progress={progress} at={at} label={item.label} text={item.text} />;
          });
          const last = threshold(index - 1, total);
          return (
            <div key={group.label}>
              <div className="mb-3 flex items-center gap-3">
                <span className="rounded-full border border-border/60 bg-white px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-foreground-mid">
                  {group.label}
                </span>
                <GroupRail progress={progress} from={first - 0.06} to={last} />
              </div>
              <ol
                className="grid list-none grid-cols-2 gap-2 p-0 md:grid-cols-[repeat(var(--cols),minmax(0,1fr))]"
                style={{ ["--cols" as string]: String(group.items.length) }}
              >
                {cells}
              </ol>
            </div>
          );
        })}
      </div>
    </Frame>
  );
}

/* ── steps: a numbered vertical sequence; a rail draws down the left
      edge and each step comes up to full ink as it is reached. ── */

function Step({
  progress,
  at,
  n,
  title,
  text,
}: {
  progress: MotionValue<number>;
  at: number;
  n: number;
  title: string;
  text?: string;
}) {
  const opacity = useTransform(progress, [at - 0.08, at], [DIM, 1]);
  const node = useTransform(progress, [at - 0.04, at], ["#ffffff", "#4b28ff"]);
  const nodeInk = useTransform(progress, [at - 0.04, at], ["#4b28ff", "#ffffff"]);
  const glow = useTransform(progress, [at - 0.04, at], [
    "0 0 0 0 rgba(75,40,255,0)",
    "0 0 0 6px rgba(75,40,255,0.12)",
  ]);
  return (
    <motion.li className="relative flex gap-4 pb-4 last:pb-0" style={{ opacity }}>
      <motion.span
        aria-hidden
        className="relative z-10 mt-3 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-primary font-mono text-[12px] tabular-nums"
        style={{ backgroundColor: node, color: nodeInk, boxShadow: glow }}
      >
        {String(n).padStart(2, "0")}
      </motion.span>
      <div className="flex-1 rounded-[18px] border border-border/60 bg-white px-4 py-3.5 sm:px-5">
        <p className="text-[16px] font-medium leading-snug text-foreground">{title}</p>
        {text ? <p className="mt-1 text-[14.5px] leading-relaxed text-muted">{text}</p> : null}
      </div>
    </motion.li>
  );
}

function Steps({ figure }: { figure: StepsFigure }) {
  const ref = useRef<HTMLElement>(null);
  const progress = useReadProgress(ref);
  const scaleY = useTransform(progress, [0.04, 0.96], [0, 1]);
  const count = figure.steps.length;
  return (
    <Frame figure={figure} progressRef={ref}>
      <div className="relative">
        <span aria-hidden className="absolute bottom-6 left-[18px] top-6 w-[3px] -translate-x-1/2 overflow-hidden rounded-full bg-primary/10">
          <motion.span
            className="absolute inset-0 origin-top rounded-full bg-gradient-to-b from-[#bd70f6] to-[#4b28ff]"
            style={{ scaleY }}
          />
        </span>
        <ol className="relative list-none p-0">
          {figure.steps.map((step, i) => (
            <Step key={step.title} progress={progress} at={threshold(i, count)} n={i + 1} title={step.title} text={step.text} />
          ))}
        </ol>
      </div>
    </Frame>
  );
}

/* ── stats: 2–4 named numbers as small bento cards in the home-page
      Stats palette (pink, blue, lavender, peach washes with one soft
      colour bloom each). A leading number counts up with NumberTicker
      when the card enters view; values stay semantic <dd> text with the
      final value always available to assistive tech. ── */

/* Skins live in globals.css (.blog-stat-0 … .blog-stat-3) so the
   wrapper inside <dl> can hold only <dt>/<dd>, as the spec requires. */
const STAT_SKINS = 4;

function StatValue({ value }: { value: string }) {
  const m = /^(\d+(?:\.\d+)?)(.*)$/.exec(value);
  if (!m) return <>{value}</>;
  const decimals = m[1].includes(".") ? m[1].split(".")[1].length : 0;
  return <NumberTicker value={Number(m[1])} decimals={decimals} suffix={m[2]} />;
}

function Stats({ figure }: { figure: StatsFigure }) {
  const ref = useRef<HTMLElement>(null);
  return (
    <Frame figure={figure} progressRef={ref}>
      <dl
        className="m-0 grid grid-cols-2 gap-3 sm:grid-cols-[repeat(var(--cols),minmax(0,1fr))]"
        /* Four stats sit 2 × 2, like the home bento; two or three share a row. */
        style={{ ["--cols" as string]: String(figure.stats.length === 4 ? 2 : figure.stats.length) }}
      >
        {figure.stats.map((s, i) => {
          return (
            <AnimateIn
              key={s.label}
              delay={i * 0.08}
              y={18}
              className={`blog-stat blog-stat-${i % STAT_SKINS} flex min-h-[150px] flex-col justify-between gap-6 p-5 sm:min-h-[180px]`}
            >
              <dt className="order-2 text-[14px] leading-snug text-muted">{s.label}</dt>
              <dd className="order-1 m-0 whitespace-nowrap text-[clamp(26px,6.2vw,34px)] sm:text-[clamp(34px,3.6vw,52px)] font-semibold leading-none tracking-[-0.03em] text-foreground">
                <StatValue value={s.value} />
              </dd>
            </AnimateIn>
          );
        })}
      </dl>
    </Frame>
  );
}

export default function BlogFigureView({ figure }: { figure: BlogFigure }) {
  switch (figure.type) {
    case "timeline":
      return <Timeline figure={figure} />;
    case "steps":
      return <Steps figure={figure} />;
    case "stats":
      return <Stats figure={figure} />;
    case "visual":
      return <Visual figure={figure} />;
    case "compare":
      return <Compare figure={figure} />;
  }
}
