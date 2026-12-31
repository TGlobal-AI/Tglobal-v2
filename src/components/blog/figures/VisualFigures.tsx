"use client";

import Image from "next/image";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, Check, Sparkles, UserCheck } from "lucide-react";

import { AnimateIn } from "@/components/primitives";
import type { CompareFigure, VisualFigure } from "@/lib/blogFigures";
import { useMounted } from "@/lib/useMounted";

const MONO = { fontFamily: "var(--font-mono), 'JetBrains Mono', monospace" } as const;

/* ── visual: a section poster. AI art fills the frame; a frosted panel
      carries the section's title and numbered key points, so the gist
      reads at a glance. On phones the panel sits under the art. Every
      word is server-rendered DOM text. ── */

export function Visual({ figure }: { figure: VisualFigure }) {
  const mounted = useMounted();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const scale = useTransform(scrollYProgress, [0, 0.55, 1], [1.12, 1, 1]);

  return (
    <figure className="m-0">
      <div
        ref={ref}
        className="relative overflow-hidden rounded-[28px] border border-white bg-[#efeaff] shadow-[0_40px_80px_-50px_rgba(75,40,255,0.55)] md:min-h-[440px]"
      >
        <div className="relative aspect-[16/9] overflow-hidden md:absolute md:inset-0 md:aspect-auto">
          <motion.div className="absolute inset-0" style={{ scale: mounted ? scale : 1, willChange: "transform" }}>
            <Image
              src={figure.image}
              alt={figure.alt}
              fill
              unoptimized
              sizes="(min-width: 1024px) 760px, 100vw"
              className="object-cover md:object-[70%_50%]"
            />
          </motion.div>
          {/* Wash so the panel side stays calm on wide screens. */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 hidden md:block"
            style={{ background: "linear-gradient(90deg, rgba(247,244,255,0.9) 0%, rgba(247,244,255,0.55) 40%, transparent 68%)" }}
          />
        </div>

        <div className="relative p-5 sm:p-7 md:flex md:min-h-[440px] md:w-[min(56%,440px)] md:items-center md:p-6">
          <div className="w-full rounded-[22px] border border-white/80 bg-white/75 p-5 shadow-[0_20px_50px_-30px_rgba(14,10,30,0.35)] backdrop-blur-xl sm:p-6">
            {figure.eyebrow ? (
              <p className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-primary" style={MONO}>
                <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-primary shadow-[0_0_10px_2px_rgba(75,40,255,0.45)]" />
                {figure.eyebrow}
              </p>
            ) : null}
            <p className="mt-3 text-balance text-[clamp(22px,2.4vw,28px)] font-semibold leading-[1.15] tracking-[-0.025em] text-foreground">
              {figure.title}
            </p>
            <ol className="mt-5 list-none space-y-3 p-0">
              {figure.points.map((point, i) => (
                <AnimateIn as="li" key={i} y={10} delay={0.08 * i} className="flex gap-3">
                  <span
                    aria-hidden
                    className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#4b28ff] to-[#bd70f6] text-[11px] font-semibold text-white"
                  >
                    {i + 1}
                  </span>
                  <span className="text-[15px] leading-[1.5] text-foreground/85">{point}</span>
                </AnimateIn>
              ))}
            </ol>
          </div>
        </div>
      </div>
      {figure.caption ? <figcaption className="blog-fig-caption">{figure.caption}</figcaption> : null}
    </figure>
  );
}

/* ── compare: two columns, e.g. what AI does vs what people do. The
      first is a lavender card, the second solid ink, with an arrow
      between them on wide screens: a handover read left to right. ── */

export function Compare({ figure }: { figure: CompareFigure }) {
  const [a, b] = figure.columns;
  return (
    <figure className="blog-fig">
      {figure.title ? <p className="blog-fig-title">{figure.title}</p> : null}
      <div className="relative grid gap-4 md:grid-cols-2 md:gap-6">
        <AnimateIn as="div" y={16} className="rounded-[22px] border border-white bg-gradient-to-br from-white to-[#ece6ff] p-6">
          <p className="flex items-center gap-3 text-[17px] font-semibold text-foreground">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-primary/10 text-primary">
              <Sparkles aria-hidden className="h-4 w-4" />
            </span>
            {a.label}
          </p>
          <ul className="mt-5 list-none space-y-3 p-0">
            {a.items.map((item, i) => (
              <li key={i} className="flex gap-3 text-[15px] leading-[1.5] text-foreground/85">
                <Check aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                {item}
              </li>
            ))}
          </ul>
        </AnimateIn>

        <span
          aria-hidden
          className="absolute left-1/2 top-1/2 z-10 hidden h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white bg-white text-primary shadow-[0_10px_30px_-10px_rgba(75,40,255,0.6)] md:grid"
        >
          <ArrowRight className="h-5 w-5" />
        </span>

        <AnimateIn as="div" y={16} delay={0.1} className="rounded-[22px] bg-[#0e0a1e] p-6 text-white">
          <p className="flex items-center gap-3 text-[17px] font-semibold">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-white/10 text-[#bd70f6]">
              <UserCheck aria-hidden className="h-4 w-4" />
            </span>
            {b.label}
          </p>
          <ul className="mt-5 list-none space-y-3 p-0">
            {b.items.map((item, i) => (
              <li key={i} className="flex gap-3 text-[15px] leading-[1.5] text-white/80">
                <Check aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-[#bd70f6]" />
                {item}
              </li>
            ))}
          </ul>
        </AnimateIn>
      </div>
      {figure.caption ? <figcaption className="blog-fig-caption">{figure.caption}</figcaption> : null}
    </figure>
  );
}
