"use client";

import { useEffect, useRef } from "react";

import AnimateIn from "@/components/primitives/AnimateIn";
import MaskReveal from "@/components/primitives/MaskReveal";

import { TERMS, TERMS_HEAD } from "./processContent";

/* № 05 — THE TERMS.
   ─────────────────────────────────────────────────────────────
   The five objections buyers actually raise (research-ranked:
   scope creep · AI-code trust · team seniority · ownership ·
   post-launch), each answered in two sentences that end on a
   concrete commitment — and the commitment STAMPS itself onto the
   page as a seal. Every answer is written to pass the voice test:
   quotable in a buyer's internal email.

   Motion: rows use the house AnimateIn stagger; the seal stamp is
   pure CSS driven by scroll position (animation-timeline: view()),
   guarded by @supports — browsers without scroll-timeline (real
   Firefox) and reduced-motion users get the seal fully set. See
   .process-seal in globals.css. No JS, no hydration surface. */

export default function ProcessTerms() {
  const lastSealRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!lastSealRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            /* Dispatch custom event when final seal enters viewport */
            const event = new CustomEvent("tg:final-seal", {
              detail: { timestamp: Date.now() },
            });
            window.dispatchEvent(event);
          }
        }
      },
      { threshold: 0.5 },
    );

    observer.observe(lastSealRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="process-terms"
      aria-labelledby="process-terms-heading"
      className="border-y border-border bg-background"
    >
      <div className="site-shell section-pad">
        <p className="editorial-label text-foreground-mid">
          <span className="tabular-nums">№ 05</span>
          <span aria-hidden className="h-px w-8 bg-foreground-mid/40" />
          <span>{TERMS_HEAD.eyebrow}</span>
        </p>
        <h2
          id="process-terms-heading"
          className="display-md mt-6 max-w-[24ch] text-balance"
        >
          <MaskReveal
            text={TERMS_HEAD.headlineBefore}
            as="span"
            className="inline"
            stagger={0.04}
            duration={0.8}
          />{" "}
          <span
            className="italic text-primary"
            style={{
              fontFamily: "var(--font-instrument-serif), Georgia, serif",
            }}
          >
            {TERMS_HEAD.accent}
          </span>{" "}
          <MaskReveal
            text={TERMS_HEAD.headlineAfter}
            as="span"
            className="inline"
            stagger={0.04}
            duration={0.8}
          />
        </h2>

        <ul role="list" className="mt-14 lg:mt-16">
          {TERMS.map((term, idx) => (
            <AnimateIn
              key={term.seal}
              as="li"
              delay={idx * 0.06}
              className="border-b border-border first:border-t"
            >
              <article className="grid grid-cols-1 gap-x-12 gap-y-4 py-8 sm:py-10 lg:grid-cols-12">
                <header className="lg:col-span-5">
                  <p
                    className="text-[11px] font-medium uppercase tracking-[0.2em] text-tertiary tabular-nums"
                    style={{
                      fontFamily:
                        "var(--font-jetbrains-mono), ui-monospace, SFMono-Regular, monospace",
                    }}
                  >
                    Clause 0{idx + 1}
                  </p>
                  <h3 className="mt-2 text-[20px] font-medium leading-snug text-foreground sm:text-[22px]">
                    {term.q}
                  </h3>
                </header>
                <div className="lg:col-span-7">
                  <p className="body-lg max-w-[58ch]">{term.a}</p>
                  {/* The commitment, stamped. */}
                  <span
                    ref={idx === TERMS.length - 1 ? lastSealRef : undefined}
                    className="process-seal mt-5 inline-block rounded-[4px] border-[1.5px] border-accent-warm px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-accent-warm"
                    style={{
                      fontFamily:
                        "var(--font-jetbrains-mono), ui-monospace, SFMono-Regular, monospace",
                      /* Resting pose — matches the stamp keyframe's
                         final frame, so browsers without
                         scroll-timeline land in the same place. */
                      transform: "rotate(-2.5deg)",
                    }}
                  >
                    {term.seal}
                  </span>
                </div>
              </article>
            </AnimateIn>
          ))}
        </ul>
      </div>
    </section>
  );
}
