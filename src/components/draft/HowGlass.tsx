"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { cn } from "@/lib/cn";

const MONO = { fontFamily: "var(--font-mono), 'JetBrains Mono', monospace" } as const;

const STEPS = [
  {
    title: "Define Your Idea",
    body: "Start with intent, not complexity. Describe what you want to build (from features to workflows) and Tglobal translates it into a structured product blueprint.",
    img: "/how-it-works/illust-1.svg",
  },
  {
    title: "Our team + AI Builds the System",
    body: "Tglobal generates architecture, code, and core logic in one continuous flow, eliminating manual setup and reducing development time drastically.",
    img: "/how-it-works/illust-2.svg",
  },
  {
    title: "Launch and Evolve",
    body: "Deploy instantly and iterate continuously. Your product adapts, improves, and scales with AI-driven updates.",
    img: "/how-it-works/illust-3.svg",
  },
] as const;

const BUILD = [
  { t: "Product Discovery", b: "We turn rough ideas into a clear build path by reviewing workflows, goals, dependencies, and the fastest route to a shippable MVP.", pre: "Discovery Completed within ", time: "24 hours", post: " of contact.", c: "#E26A78" },
  { t: "Demo Prototype", b: "A clickable demo lands in your inbox so you feel the product before a single sprint starts. Direction confirmed before scope is committed.", pre: "Demo of the product is sent in ", time: "36 hours", post: "", c: "#4B7DD0" },
  { t: "PRD Creation", b: "We translate product vision into a scoped PRD, prioritised release plan, and the exact decisions the build team needs next.", pre: "PRD shared and reviewed in ", time: "48 hours", post: "", c: "#7A5CF0" },
  { t: "Task Creation", b: "Granular tickets, owner mapping, and acceptance criteria. Every task ready for engineering to pick up and run.", pre: "Backlog cut and assigned within ", time: "24 hours", post: "", c: "#3FA56F" },
  { t: "AI-Assisted Engineering", b: "Our engineers ship in tandem with AI accelerators. Full features moving from blank repo to staging in days, not months.", pre: "First feature live within ", time: "5 days", post: "", c: "#D8893E" },
  { t: "QA & Launch", b: "Automated and manual QA in lockstep with development. Every release is regression-tested across devices before it ships.", pre: "Coverage report delivered within ", time: "12 hours", post: " of cut.", c: "#A75AC4" },
  { t: "DevOps & Scale", b: "Infrastructure, CI/CD, monitoring, and release operations are set up early so the full product can keep scaling after the MVP launches.", pre: "Production handover within ", time: "7 days", post: " of launch.", c: "#2A9097" },
] as const;

export default function HowGlass() {
  const railRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  /* track which card is centred so the pager follows swipes */
  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    const cards = Array.from(rail.children) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(cards.indexOf(e.target as HTMLElement));
        }
      },
      { root: rail, threshold: 0.6 },
    );
    cards.forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, []);

  const go = (i: number) => {
    const rail = railRef.current;
    const card = rail?.children[Math.max(0, Math.min(BUILD.length - 1, i))] as HTMLElement | undefined;
    if (rail && card) rail.scrollTo({ left: card.offsetLeft - rail.offsetLeft - 20, behavior: "smooth" });
  };

  return (
    <section id="how" className="relative z-10 scroll-mt-28 py-16 lg:py-24">
      <div className="mx-auto w-full max-w-[1320px] px-5 sm:px-8">
        <p className="text-[13px] font-medium uppercase tracking-[0.18em] text-foreground/55" style={MONO}>
          How TGlobal Works
        </p>
        <div className="mt-3 grid gap-6 lg:grid-cols-2 lg:items-end">
          <h2 className="text-[clamp(38px,5.4vw,76px)] font-medium leading-[0.98] tracking-[-0.04em] text-foreground">
            From Idea to Production, Instantly
          </h2>
          <p className="max-w-[40ch] text-[clamp(17px,1.4vw,20px)] leading-snug text-foreground/70 lg:justify-self-end">
            We utilise AI models and combine them with your ideas to build scalable products.
          </p>
        </div>

        <ol className="mt-10 grid gap-4 sm:gap-5 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.title} className="gm gm-lift flex flex-col overflow-hidden rounded-[32px]">
              <div className="relative grid aspect-[4/3] place-items-center bg-white/35 p-6">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={s.img} alt="" className="max-h-full w-auto" />
                <span className="gl absolute left-4 top-4 grid h-10 w-10 place-items-center rounded-full text-[15px] font-semibold text-foreground">
                  {i + 1}
                </span>
              </div>
              <div className="p-6 pt-5">
                <h3 className="text-[21px] font-medium leading-tight tracking-[-0.02em] text-foreground">{s.title}</h3>
                <p className="mt-2 text-[15px] leading-snug text-foreground/65">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-20 grid gap-6 lg:grid-cols-2 lg:items-end">
          <h2 className="text-[clamp(34px,4.6vw,64px)] font-medium leading-[0.98] tracking-[-0.04em] text-foreground">
            Quickly Build Impactful Softwares.
          </h2>
          <p className="max-w-[46ch] text-[clamp(16px,1.3vw,19px)] leading-snug text-foreground/70 lg:justify-self-end">
            This is Agile development driven by AI agents augmenting elite engineers to develop at
            super-fast speeds. Strategy no longer waits for execution. It becomes execution.
          </p>
        </div>
      </div>

      {/* gallery rail */}
      <div
        ref={railRef}
        className="gw-scroll-snap mt-10 flex gap-4 overflow-x-auto px-5 pb-6 sm:gap-5 sm:px-8 lg:px-[max(2rem,calc((100vw-1320px)/2+2rem))]"
        aria-label="Build steps"
      >
        {BUILD.map((s, i) => (
          <article
            key={s.t}
            className="gm flex w-[82vw] max-w-[400px] shrink-0 snap-start flex-col overflow-hidden rounded-[32px] sm:w-[380px]"
          >
            <div className="relative grid aspect-[5/3] place-items-center p-5" style={{ background: `linear-gradient(160deg, ${s.c}26, ${s.c}0d)` }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/services/illust-${i + 1}.svg`} alt="" className="max-h-full w-auto" />
              <span
                className="gl absolute left-4 top-4 rounded-full px-3 py-1 text-[12px] font-medium uppercase tracking-[0.14em] text-foreground/75"
                style={MONO}
              >
                Step {i + 1}
              </span>
            </div>
            <div className="flex flex-1 flex-col p-6 pt-5">
              <h3 className="text-[21px] font-medium leading-tight tracking-[-0.02em] text-foreground">{s.t}</h3>
              <p className="mt-2 flex-1 text-[15px] leading-snug text-foreground/65">{s.b}</p>
              <p className="mt-5 flex items-center gap-2 text-[14px] text-foreground/75">
                <span aria-hidden className="h-2 w-2 shrink-0 rounded-full" style={{ background: s.c, boxShadow: `0 0 10px ${s.c}` }} />
                <span>
                  {s.pre}
                  <strong className="font-semibold text-foreground">{s.time}</strong>
                  {s.post}
                </span>
              </p>
            </div>
          </article>
        ))}
      </div>

      {/* glass pager, like the iOS gallery control */}
      <div className="mt-4 flex justify-center">
        <div className="gl flex items-center gap-1 rounded-full p-1.5">
          <button
            type="button"
            onClick={() => go(active - 1)}
            disabled={active === 0}
            aria-label="Previous step"
            className="gl-press grid h-9 w-9 place-items-center rounded-full text-foreground disabled:opacity-30 hover:bg-white/60"
          >
            <ChevronLeft aria-hidden className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-1.5 px-2">
            {BUILD.map((s, i) => (
              <button
                key={s.t}
                type="button"
                onClick={() => go(i)}
                aria-label={`Go to step ${i + 1}: ${s.t}`}
                aria-current={i === active ? "step" : undefined}
                className={cn(
                  "h-2 rounded-full bg-foreground/70 transition-all duration-500",
                  i === active ? "w-6" : "w-2 opacity-35 hover:opacity-60",
                )}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => go(active + 1)}
            disabled={active === BUILD.length - 1}
            aria-label="Next step"
            className="gl-press grid h-9 w-9 place-items-center rounded-full text-foreground disabled:opacity-30 hover:bg-white/60"
          >
            <ChevronRight aria-hidden className="h-5 w-5" />
          </button>
        </div>
      </div>
    </section>
  );
}
