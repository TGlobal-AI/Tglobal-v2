"use client";

import { motion, useTransform, type MotionValue } from "framer-motion";
import { useRef, type ReactNode } from "react";

import type { BlogFigure, StatsFigure, StepsFigure, TimelineFigure } from "@/lib/blogFigures";
import { threshold, useReadProgress } from "./useReadProgress";

/* The three ```viz figure types a post can use (see src/lib/blogFigures.ts).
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
  const wash = useTransform(progress, [at - 0.06, at], ["rgba(75,40,255,0)", "rgba(75,40,255,0.06)"]);
  return (
    <motion.li
      className="relative flex flex-col gap-1.5 rounded-[14px] border border-border px-3.5 pb-3.5 pt-3"
      style={{ opacity, backgroundColor: wash }}
    >
      <motion.span aria-hidden className="absolute inset-x-3.5 top-0 h-[2px] rounded-full" style={{ backgroundColor: ink }} />
      <span className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-primary">{label}</span>
      <span className="text-[14px] leading-snug text-foreground">{text}</span>
    </motion.li>
  );
}

function GroupRail({ progress, from, to }: { progress: MotionValue<number>; from: number; to: number }) {
  const scaleX = useTransform(progress, [from, to], [0, 1]);
  return (
    <span aria-hidden className="relative block h-px flex-1 bg-border">
      <motion.span className="absolute inset-0 origin-left bg-primary" style={{ scaleX }} />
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
                <span className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-foreground-mid">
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
  return (
    <motion.li className="relative flex gap-4 pb-6 last:pb-0" style={{ opacity }}>
      <motion.span
        aria-hidden
        className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-primary font-mono text-[12px] tabular-nums"
        style={{ backgroundColor: node, color: nodeInk }}
      >
        {String(n).padStart(2, "0")}
      </motion.span>
      <div className="pt-1">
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
        <span aria-hidden className="absolute bottom-4 left-4 top-4 w-px -translate-x-1/2 bg-border">
          <motion.span className="absolute inset-0 origin-top bg-primary" style={{ scaleY }} />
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

/* ── stats: 2–4 named numbers. Each rises to full ink with a rule
      drawing under it, in reading order. Values stay plain DOM text
      (DESIGN.md §VIII.6: metrics as semantic HTML). ── */

function Stat({ progress, at, value, label }: { progress: MotionValue<number>; at: number; value: string; label: string }) {
  const opacity = useTransform(progress, [at - 0.1, at], [DIM, 1]);
  const scaleX = useTransform(progress, [at - 0.1, at], [0, 1]);
  return (
    <motion.div className="flex flex-col gap-2" style={{ opacity }}>
      <dt className="order-2 text-[14px] leading-snug text-muted">{label}</dt>
      <dd className="order-1 m-0 whitespace-nowrap text-[clamp(26px,2.6vw,36px)] font-medium leading-none tracking-[-0.04em] text-foreground tabular-nums">
        {value}
      </dd>
      <span aria-hidden className="order-3 relative mt-1 block h-px bg-border">
        <motion.span className="absolute inset-0 origin-left bg-primary" style={{ scaleX }} />
      </span>
    </motion.div>
  );
}

function Stats({ figure }: { figure: StatsFigure }) {
  const ref = useRef<HTMLElement>(null);
  const progress = useReadProgress(ref);
  const count = figure.stats.length;
  return (
    <Frame figure={figure} progressRef={ref}>
      <dl className="m-0 grid grid-cols-2 gap-x-8 gap-y-8 sm:grid-cols-[repeat(var(--cols),minmax(0,1fr))]" style={{ ["--cols" as string]: String(count) }}>
        {figure.stats.map((s, i) => (
          <Stat key={s.label} progress={progress} at={threshold(i, count)} value={s.value} label={s.label} />
        ))}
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
  }
}
