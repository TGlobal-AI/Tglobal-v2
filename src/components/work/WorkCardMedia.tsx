"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

import type { CaseStudy } from "@/app/work/data";

const MONO = { fontFamily: "var(--font-mono), 'JetBrains Mono', monospace" } as const;

function hostOf(url?: string) {
  if (!url) return "";
  try {
    return new URL(url).host.replace(/^www\./, "");
  } catch {
    return url;
  }
}

/* ─── Site preview ────────────────────────────────────────────────
   A short, muted screen recording of the client's PUBLIC site, framed
   as a glass browser window. The video only downloads once the card
   is near the viewport (preload="none" + poster), plays while at least
   a third of it is on screen and pauses when it leaves, so a page of
   cards never decodes more than a couple of clips at once. Reduced
   motion keeps the poster still. */
export function VideoCover({
  study,
  index,
  variant,
}: {
  study: CaseStudy;
  index: number;
  variant: "wide" | "compact";
}) {
  const frameRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const reduce = useReducedMotion();
  const [playing, setPlaying] = useState(false);
  const host = hostOf(study.liveUrl);

  useEffect(() => {
    const el = frameRef.current;
    const video = videoRef.current;
    if (!el || !video || reduce) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        if (entry.isIntersecting) {
          video.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
        } else {
          video.pause();
          setPlaying(false);
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduce]);

  return (
    <div
      ref={frameRef}
      className="relative overflow-hidden rounded-2xl p-2 sm:p-2.5"
      style={{
        background: `linear-gradient(140deg, ${study.accentColor} 0%, #0E0A1E 60%, #03020B 100%)`,
      }}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full"
        style={{ background: study.accentColor, filter: "blur(90px)", opacity: 0.55 }}
      />

      {/* Browser chrome — glass bar with traffic lights + address pill */}
      <div className="lg-dark relative z-[1] flex items-center gap-2 rounded-t-xl rounded-b-none px-3 py-2.5">
        <span aria-hidden className="flex gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
        </span>
        <span
          className="mx-auto inline-flex min-w-0 items-center gap-1.5 truncate rounded-full bg-white/10 px-3 py-0.5 text-[11px] text-white/80"
          style={MONO}
        >
          <span
            aria-hidden
            className="h-1.5 w-1.5 shrink-0 rounded-full"
            style={{ background: playing ? "#28c840" : "rgba(255,255,255,0.5)" }}
          />
          {host}
        </span>
        {/* Right side left clear for the card's status pill */}
        <span aria-hidden className="w-20 shrink-0 sm:w-24" />
      </div>

      <div
        className={
          "relative z-[1] overflow-hidden rounded-b-xl bg-black " +
          (variant === "wide" ? "aspect-[16/9]" : "aspect-[16/10]")
        }
      >
        <video
          ref={videoRef}
          className="absolute inset-0 h-full w-full object-cover object-top"
          src={study.video?.src}
          poster={study.video?.poster}
          muted
          loop
          playsInline
          preload="none"
          aria-label={`Screen recording of ${host}`}
        />
        {/* Bottom scrim carries the semantic client heading */}
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-4 pt-14 sm:p-5 sm:pt-16">
          <div className="min-w-0">
            <p className="mb-1 text-[11px] uppercase tracking-[0.16em] text-white/70" style={MONO}>
              {study.region} · {study.year}
            </p>
            <h3
              className="font-medium leading-[0.92] tracking-[-0.04em] text-white"
              style={{ fontSize: variant === "wide" ? "clamp(30px, 3.6vw, 52px)" : "clamp(26px, 3vw, 42px)" }}
            >
              {study.client}
            </h3>
          </div>
          <span aria-hidden className="shrink-0 pb-1 text-[11px] uppercase tracking-[0.16em] text-white/60" style={MONO}>
            N° {String(index).padStart(2, "0")}
          </span>
        </div>
      </div>
    </div>
  );
}

/* ─── Roopshree production flow ───────────────────────────────────
   Roopshree's dashboard holds real production data, so instead of a
   recording the card draws the idea in code: raw materials feed a
   bill of materials, and finishing a design consumes the stock. Bars
   and labels are illustrative only. */
const MATERIALS = [
  { name: "Cotton fabric", w: 0.82 },
  { name: "Lining", w: 0.64 },
  { name: "Buttons", w: 0.71 },
] as const;

export function BomFlowMockup({
  study,
  index,
  variant,
}: {
  study: CaseStudy;
  index: number;
  variant: "wide" | "compact";
}) {
  const reduce = useReducedMotion();
  const loop = { duration: 4.8, repeat: Infinity, ease: "easeInOut" as const };

  return (
    <div
      className={
        "relative overflow-hidden rounded-2xl " + (variant === "wide" ? "aspect-[16/9]" : "aspect-[16/10]")
      }
      style={{ background: `linear-gradient(140deg, ${study.accentColor} 0%, #0E0A1E 58%, #03020B 100%)` }}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -left-10 bottom-0 h-56 w-56 rounded-full"
        style={{ background: "#bd70f6", filter: "blur(110px)", opacity: 0.35 }}
      />
      <p className="absolute left-4 top-3 text-[11px] uppercase tracking-[0.16em] text-white/60 sm:top-4" style={MONO}>
        N° {String(index).padStart(2, "0")} · product motion
      </p>

      <div aria-hidden className="absolute inset-x-4 top-11 bottom-[38%] grid grid-cols-[1fr_auto_1fr_auto_1fr] items-stretch gap-2 sm:inset-x-6 sm:top-12">
        {/* Raw materials */}
        <div className="lg-dark rounded-xl p-2.5 sm:p-3">
          <p className="mb-2 text-[9px] uppercase tracking-[0.14em] text-white/60 sm:text-[10px]" style={MONO}>
            Raw materials
          </p>
          <div className="space-y-1.5">
            {MATERIALS.map((m, i) => (
              <div key={m.name}>
                <p className="truncate text-[9px] text-white/80 sm:text-[10px]">{m.name}</p>
                <div className="mt-0.5 h-1.5 overflow-hidden rounded-full bg-white/10">
                  <motion.div
                    className="h-full origin-left rounded-full"
                    style={{ background: i === 0 ? "#bd70f6" : i === 1 ? "#7c5cff" : "#00a656", width: `${m.w * 100}%` }}
                    animate={reduce ? undefined : { scaleX: [1, 1, 0.62, 0.62, 1] }}
                    transition={{ ...loop, times: [0, 0.45, 0.62, 0.92, 1], delay: i * 0.08 }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <FlowArrow reduce={!!reduce} delay={0} />

        {/* Bill of materials */}
        <div className="lg-dark rounded-xl p-2.5 sm:p-3">
          <p className="mb-2 text-[9px] uppercase tracking-[0.14em] text-white/60 sm:text-[10px]" style={MONO}>
            Bill of materials
          </p>
          <p className="text-[11px] font-medium text-white sm:text-[13px]">Kurta · style A</p>
          <ul className="mt-1.5 space-y-1 text-[9px] text-white/70 sm:text-[10px]">
            <li className="flex justify-between gap-2"><span>Fabric</span><span style={MONO}>2.5 m</span></li>
            <li className="flex justify-between gap-2"><span>Lining</span><span style={MONO}>1 m</span></li>
            <li className="flex justify-between gap-2"><span>Buttons</span><span style={MONO}>6</span></li>
          </ul>
        </div>

        <FlowArrow reduce={!!reduce} delay={0.9} />

        {/* Finished goods */}
        <div className="lg-dark rounded-xl p-2.5 sm:p-3">
          <p className="mb-2 text-[9px] uppercase tracking-[0.14em] text-white/60 sm:text-[10px]" style={MONO}>
            Production
          </p>
          <div className="grid w-fit grid-cols-4 gap-1">
            {Array.from({ length: 8 }).map((_, i) => (
              <motion.span
                key={i}
                className="h-3 w-3 rounded-[4px] bg-white/15 sm:h-3.5 sm:w-3.5"
                animate={reduce ? undefined : { backgroundColor: ["rgba(255,255,255,0.15)", "rgba(255,255,255,0.15)", "#00a656", "#00a656", "rgba(255,255,255,0.15)"] }}
                transition={{ ...loop, times: [0, 0.5 + i * 0.03, 0.56 + i * 0.03, 0.92, 1] }}
              />
            ))}
          </div>
          <p className="mt-2 text-[9px] text-white/60 sm:text-[10px]">Stock consumed automatically</p>
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6">
        <p className="mb-2 text-[11px] uppercase tracking-[0.16em] text-white/65" style={MONO}>
          {study.region} · {study.year}
        </p>
        <h3
          className="font-medium leading-[0.92] tracking-[-0.05em] text-white"
          style={{ fontSize: variant === "wide" ? "clamp(32px, 4.4vw, 64px)" : "clamp(28px, 3.6vw, 48px)", opacity: 0.95 }}
        >
          {study.client}
        </h3>
      </div>
    </div>
  );
}

function FlowArrow({ reduce, delay }: { reduce: boolean; delay: number }) {
  return (
    <div className="relative h-px w-5 self-center bg-white/25 sm:w-8">
      <motion.span
        className="absolute -top-[3px] left-0 h-[7px] w-[7px] rounded-full bg-white shadow-[0_0_10px_rgba(255,255,255,0.9)]"
        animate={reduce ? undefined : { left: ["0%", "100%", "100%"], opacity: [0, 1, 0] }}
        transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 0.8, delay, ease: "easeInOut" }}
      />
    </div>
  );
}
