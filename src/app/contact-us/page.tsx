import type { Metadata } from "next";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FilmGrain from "@/components/about/FilmGrain";
import { ScrollProgress } from "@/components/primitives";
import ScrollGovernor from "@/components/primitives/ScrollGovernor";
import ContactBackdrop from "@/components/contact/ContactBackdrop";
import ContactSnap from "@/components/contact/ContactSnap";
import LedgerForm from "@/components/contact/LedgerForm";
import LedgerClose from "@/components/contact/LedgerClose";
import OpenWeek from "@/components/contact/OpenWeek";
import { COVER, META } from "@/components/contact/ledgerContent";

export const metadata: Metadata = {
  title: META.title,
  description: META.description,
  alternates: { canonical: `https://tglobal.in${META.path}` },
  /* Hidden surface (2026-08-05 ruling): the booking modal is the
     public path now. The page stays live and fully working for
     anyone with the direct link, but it is delisted from the nav,
     the footer and the sitemap, and asks not to be indexed. */
  robots: { index: false, follow: false },
  openGraph: {
    type: "website",
    title: META.title,
    description: META.description,
    url: `https://tglobal.in${META.path}`,
    siteName: "TGlobal",
    /* This page has no own og-image route; explicitly reuse the
       site card (a page-level openGraph object suppresses the root
       file-convention image, which left shares imageless). */
    images: [
      {
        url: "https://tglobal.in/opengraph-image",
        width: 1200,
        height: 630,
        alt: "TGlobal: Software, without the friction",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact us · TGlobal",
    description: "A fixed-cost sprint plan on your desk in 48 hours.",
  },
};

/* JSON-LD. ContactPage + BreadcrumbList are the house pattern; Service
   carries the commercial offer. Deliberately NO FAQPage or HowTo —
   Google removed both rich results (HowTo 2023, FAQ 2026), so shipping
   them is dead weight in the DOM. */

const WEBPAGE_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "ContactPage",
  url: `https://tglobal.in${META.path}`,
  name: "Contact us · TGlobal",
  description: META.description,
  mainEntity: {
    "@type": "Organization",
    name: "TGlobal",
    url: "https://tglobal.in",
    email: "growth@tglobal.in",
    areaServed: "Worldwide",
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "sales",
      email: "growth@tglobal.in",
      availableLanguage: ["en"],
    },
  },
  isPartOf: { "@type": "WebSite", name: "TGlobal", url: "https://tglobal.in" },
} as const;

const BREADCRUMB_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://tglobal.in" },
    {
      "@type": "ListItem",
      position: 2,
      name: "Contact us",
      item: `https://tglobal.in${META.path}`,
    },
  ],
} as const;

const SERVICE_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Fixed-cost two-week engineering sprint",
  serviceType: "Software product engineering",
  provider: { "@type": "Organization", name: "TGlobal", url: "https://tglobal.in" },
  areaServed: "Worldwide",
  description:
    "A fixed-cost two-week sprint that ships a working vertical slice into your own repository and cloud accounts. Scope, price and deadline are fixed before work starts.",
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Sprint engagements",
    itemListElement: [
      {
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: "Two-week vertical slice sprint",
          description:
            "Spec locked Monday, working software in production by the second Friday. Code lands in your repository from day one.",
        },
      },
    ],
  },
} as const;

/**
 * /contact-us — "The Ledger".
 *
 * The page is an intake record, not a contact form: you open a
 * dossier, write the first leaf, and filing it starts a 48-hour clock.
 *
 * Flow:
 *   1 THE RECORD  pitch + three-leaf intake in one composition
 *   2 OPEN WEEK   live booking (degrades to a closed planner)
 *   3 CLOSE       the last objection, removed
 *
 * The field schema is shared with the homepage CTA via src/lib/contact
 * — the same lead, filed from either surface.
 */
export default function ContactPage() {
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
      <Navbar theme="light" />
      <FilmGrain />
      <ContactSnap />
      <ScrollGovernor />

      <main id="main-content" tabIndex={-1} className="relative text-foreground">
        {/* One shared animated ground for all three sections; each
            section is transparent so only the content changes as the
            page scrolls (Rhyth's ruling, borrowed from /about). */}
        <ContactBackdrop />

        {/* ── 1 · THE RECORD (hero = form = page) ───────────── */}
        <section
          id="record"
          aria-labelledby="cover-heading"
          className="relative overflow-hidden"
        >
          <div className="site-shell section-pad relative">
            {/* The billboard: full-width centered headline over the
                record. Section eyebrows are off on this page per the
                minimal ruling; the record argues for itself. */}
            {/* Billboard override per Rhyth's ruling: heavier and larger
                than the display-xl base, with clear air under the nav. */}
            <h1
              id="cover-heading"
              className="display-xl mt-10 text-balance text-center lg:mt-20"
              style={{
                fontSize: "clamp(56px, 9.5vw, 150px)",
                fontWeight: 600,
                lineHeight: 1.08,
              }}
            >
              {COVER.headlineBefore}
              <span
                className="italic text-primary"
                style={{
                  fontFamily: "var(--font-instrument-serif), Georgia, serif",
                }}
              >
                {COVER.accent}
              </span>
            </h1>

            <div className="mt-14 lg:mt-20">
              <LedgerForm />
            </div>
          </div>
        </section>

        {/* ── 2 · OPEN WEEK ───────────────────────────────────── */}
        <div id="open-week">
          <OpenWeek />
        </div>

        {/* ── 3 · THE CLOSE ───────────────────────────────────── */}
        <LedgerClose />

        <Footer />
      </main>
    </>
  );
}
