import type { Metadata } from "next";

/* Server-component layout wrapper for /privacy. Exists solely to
 * own the `metadata` export — page.tsx is a client component (uses
 * IntersectionObserver + framer-motion) and Next.js disallows
 * exporting metadata from "use client" files. The layout passes
 * children straight through; no extra DOM. */

export const metadata: Metadata = {
  /* Plain page name — the root layout template appends " · TGlobal".
     (Hardcoding the brand here produced the doubled live title
     "Privacy Policy — TGlobal · TGlobal".) */
  title: "Privacy Policy",
  description:
    "What we collect, and why. How TGlobal handles personal data submitted through our contact forms, who we share it with, and the rights you have over it.",
  /* The share card stays deliberately restrained (see
     opengraph-image.tsx alongside this file), but the tags must be
     complete: og:type/og:url/siteName were missing entirely, and the
     root layout's OG image does NOT cascade here once this route
     defines its own openGraph object — verified on the live site. */
  openGraph: {
    type: "website",
    url: "https://tglobal.in/privacy",
    siteName: "TGlobal",
    title: "Privacy Policy — TGlobal",
    description:
      "What we collect, and why. How TGlobal handles personal data submitted through our contact forms, who we share it with, and the rights you have over it.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Privacy Policy — TGlobal",
    description:
      "What we collect, why, who we share it with, and the rights you have over your data.",
  },
  alternates: {
    /* Relative is intentional — metadataBase in the root layout
       resolves it to https://tglobal.in/privacy in the rendered HTML
       (verified live). */
    canonical: "/privacy",
  },
};

export default function PrivacyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
