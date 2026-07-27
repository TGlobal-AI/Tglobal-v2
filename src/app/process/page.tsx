import type { Metadata } from "next";

import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import FilmGrain from "@/components/about/FilmGrain";
import ProcessBillboard from "@/components/process/ProcessBillboard";
import ProcessFork from "@/components/process/ProcessFork";
import ProcessHero from "@/components/process/ProcessHero";
import ProcessHUD from "@/components/process/ProcessHUD";
import ProcessOwnership from "@/components/process/ProcessOwnership";
import ProcessSectionNav from "@/components/process/ProcessSectionNav";
import ProcessTenDays from "@/components/process/ProcessTenDays";
import ProcessTerms from "@/components/process/ProcessTerms";
import { ScrollProgress } from "@/components/primitives";
import ScrollGovernor from "@/components/primitives/ScrollGovernor";

export const metadata: Metadata = {
  /* Keyword-bearing title — layout template appends " · TGlobal".
     Rendered: "How we work: AI-native sprints to production · TGlobal" */
  title: "How we work: AI-native sprints to production",
  description:
    "Sprints, not quarters. A week to scope, two weeks to ship. Here's exactly how a TGlobal engagement runs from first call to live system.",
  alternates: { canonical: "https://tglobal.in/process" },
  openGraph: {
    type: "website",
    title: "How we work · TGlobal",
    description:
      "Demos trump decks. Two weeks to ship. Here's exactly how every engagement runs.",
    url: "https://tglobal.in/process",
    siteName: "TGlobal",
  },
  twitter: {
    card: "summary_large_image",
    title: "How we work · TGlobal",
    description: "Demos trump decks. Two weeks to ship.",
  },
};

/* JSON-LD — page-specific schemas, separate from the site-wide
   Organization + WebSite in layout.tsx. Three blocks:

     1. WebPage — declares this page with mainEntity = Organization
     2. BreadcrumbList — Home → How we work
     3. Service — the two-week fixed-cost sprint offering. */

const WEBPAGE_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  url: "https://tglobal.in/process",
  name: "How we work · TGlobal",
  description:
    "Sprints, not quarters. A week to scope, two weeks to ship. Here's exactly how a TGlobal engagement runs from first call to live system.",
  mainEntity: {
    "@type": "Organization",
    name: "TGlobal",
    url: "https://tglobal.in",
  },
  isPartOf: { "@type": "WebSite", name: "TGlobal", url: "https://tglobal.in" },
} as const;

const BREADCRUMB_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    {
      "@type": "ListItem",
      position: 1,
      name: "Home",
      item: "https://tglobal.in",
    },
    {
      "@type": "ListItem",
      position: 2,
      name: "How we work",
      item: "https://tglobal.in/process",
    },
  ],
} as const;

/* Service schema — the 2026-relevant type for a methodology page
   (HowTo schema was removed: Google dropped HowTo rich results in
   2023, so it was dead weight in every crawl). */
const SERVICE_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Two-Week Fixed-Cost Product Development",
  serviceType: "Software development",
  description:
    "Full-stack product delivery in fixed-cost two-week sprints. One-page SOW, Friday demos, production code by week three, full code ownership transfer from day one.",
  provider: {
    "@type": "Organization",
    name: "TGlobal",
    url: "https://tglobal.in",
  },
  areaServed: "Worldwide",
  url: "https://tglobal.in/process",
} as const;

/* /process — TIME MADE PHYSICAL (six beats + furniture).
   ─────────────────────────────────────────────────────────────
   Full redesign per docs/process-redesign-plan.md. The page's
   content IS time — two weeks, Fridays, day-by-day cadence — so
   the whole page is one engagement you live through by scrolling:
   scroll = calendar time. Light shader bookends; dark only inside
   surfaces. Copy bank: src/components/process/processContent.ts.

     № 01 The Quarter Collapse— the spectacle hero: a wall of 91
                               ghost day-cells (one agency quarter)
                               detonates on scroll; in the cleared
                               air the headline ships through
                               SPEC → BUILD → SHIP and stamps LIVE.
     № 02 The Fork           — contrast made kinetic: two lanes
                               scroll at different speeds; agency
                               moments get struck through and fog
                               out, ours set in ink and hit LIVE.
     № 03 Ten Days One Scroll— the centerpiece: each beat is one
                               sprint day; a huge day numeral
                               ticks 01→10 while a structure
                               assembles layer by layer. The five
                               steps ride along as chapter chips.
     № 04 What You'll Own    — SOW, repo, demo, ADRs, dashboard,
                               runbook dealt across the table to
                               the reader's side; tools appear as
                               one quiet line inside artifacts.
     № 05 The Terms          — five objections answered in two
                               sentences, each ending in a
                               commitment that stamps in as a seal.
     № 06 Your Monday Is Open— billboard close on the hero's
                               shader (bookend); HUD lands on
                               "MON — yours".

   Site furniture:
     • ScrollProgress  — 3px brand-purple bar at viewport top
     • ProcessSectionNav — sticky vertical dot rail (desktop only)
     • ProcessHUD      — sprint-day slate, bottom-left (desktop):
                         page progress rendered as MON W1 → FRI W2
     • FilmGrain       — global SVG feTurbulence texture overlay */

export default function ProcessPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(WEBPAGE_SCHEMA) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(BREADCRUMB_SCHEMA) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(SERVICE_SCHEMA) }}
      />

      <ScrollProgress />
      <ScrollGovernor />
      <ProcessSectionNav />
      <ProcessHUD />
      <FilmGrain />

      <Navbar theme="light" />
      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 bg-background text-foreground"
      >
        <ProcessHero />
        <ProcessFork />
        <ProcessTenDays />
        <ProcessOwnership />
        <ProcessTerms />
        <ProcessBillboard />
      </main>
      <Footer />
    </>
  );
}
