import Link from "next/link";

import { CLOSE } from "./ledgerContent";

/* № 04 — THE CLOSE.
   ─────────────────────────────────────────────────────────────
   One objection left ("what does this cost me to find out?") and one
   sentence that removes it. Lavender appears as the accent word only:
   a full-height wash here would make punctuation into surface, which
   the palette law forbids.

   Server component: static copy, no JavaScript. */
export default function LedgerClose() {
  return (
    <section
      id="close"
      aria-labelledby="close-heading"
      className="flex min-h-svh items-center"
    >
      <div className="site-shell section-pad w-full text-center">
        <h2
          id="close-heading"
          className="display-lg mx-auto max-w-[18ch] text-balance"
        >
          {CLOSE.headlineParts[0]}
          <span
            className="italic text-primary"
            style={{ fontFamily: "var(--font-instrument-serif), Georgia, serif" }}
          >
            {CLOSE.accentWord}
          </span>
          {CLOSE.headlineParts[2]}
        </h2>

        <p className="body-lg mx-auto mt-6 max-w-[54ch] text-balance text-muted">
          {CLOSE.body}
        </p>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-5">
          <Link
            href="#record"
            className="focus-ring inline-flex min-h-[48px] items-center gap-2 rounded-full bg-primary px-7 text-[15px] font-medium text-white shadow-[0_10px_26px_-14px_rgba(75,40,255,0.7)] transition-all duration-200 hover:bg-primary-dark active:scale-[0.985]"
          >
            {CLOSE.primaryCta}
          </Link>
          <Link
            href={CLOSE.secondary.href}
            className="focus-ring inline-flex min-h-[48px] items-center text-[15px] text-foreground-mid underline decoration-1 underline-offset-4 transition-colors hover:text-primary"
          >
            {CLOSE.secondary.text}
          </Link>
        </div>
      </div>
    </section>
  );
}
