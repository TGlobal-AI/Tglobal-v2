import type { Metadata } from "next";
import Image from "next/image";
import { Rss } from "lucide-react";

import BlogBrowser, { type BrowserPost } from "@/components/blog/BlogBrowser";
import BlogCTA from "@/components/blog/BlogCTA";
import { AnimateIn } from "@/components/primitives";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { BLOG_URL, formatPostDate, getAllPosts } from "@/lib/blog";

/**
 * /blog — index of posts, newest first.
 *
 * Server component, fully static: the list is read from
 * content/blog/posts at build time (see src/lib/blog.ts). A new post
 * appears here on the next deploy of `main`.
 *
 * Layout: a lavender-wash header (title, summary, AI cover art), then
 * BlogBrowser (search, topic chips, featured post, card grid), then
 * the MeshGradient CTA bookend before the footer. Every title, date
 * and summary is SSR text (§VIII.2); search and filters are a client
 * layer on top.
 */

const DESCRIPTION =
  "Weekly notes from TGlobal on shipping AI-native software: fixed-scope sprints, architecture calls, and what we learn in production.";

export const metadata: Metadata = {
  title: "Blog",
  description: DESCRIPTION,
  alternates: {
    canonical: BLOG_URL,
    types: { "application/rss+xml": [{ url: "/blog/rss.xml", title: "TGlobal Blog" }] },
  },
  openGraph: {
    type: "website",
    url: BLOG_URL,
    siteName: "TGlobal",
    title: "Blog · TGlobal",
    description: DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: "Blog · TGlobal",
    description: DESCRIPTION,
  },
};

export default function BlogIndexPage() {
  const posts = getAllPosts();

  const schema = {
    "@context": "https://schema.org",
    "@type": "Blog",
    url: BLOG_URL,
    name: "TGlobal Blog",
    description: DESCRIPTION,
    publisher: { "@type": "Organization", name: "TGlobal", url: "https://tglobal.in" },
    blogPost: posts.map((p) => ({
      "@type": "BlogPosting",
      headline: p.title,
      url: `${BLOG_URL}/${p.slug}`,
      datePublished: p.date,
      dateModified: p.updated,
    })),
  };
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://tglobal.in" },
      { "@type": "ListItem", position: 2, name: "Blog", item: BLOG_URL },
    ],
  };

  const list: BrowserPost[] = posts.map((p) => ({
    slug: p.slug,
    title: p.title,
    accent: p.accent,
    description: p.description,
    date: p.date,
    dateLabel: formatPostDate(p.date),
    tags: p.tags,
    readingMinutes: p.readingMinutes,
    cover: p.cover,
  }));
  const topicCount = new Set(posts.flatMap((p) => p.tags)).size;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
      <Navbar theme="light" />

      <main id="main-content" tabIndex={-1} className="relative isolate flex-1 bg-white">
        {/* Header: lavender wash like the site's heroes, words left, AI art right. */}
        <header className="relative overflow-hidden">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-10"
            style={{
              background:
                "radial-gradient(ellipse 70% 60% at 85% 20%, rgba(189,112,246,0.22), transparent 70%), radial-gradient(ellipse 60% 55% at 10% 0%, rgba(75,40,255,0.12), transparent 70%), linear-gradient(180deg, #f7f4ff 0%, #ffffff 100%)",
            }}
          />
          <div className="mx-auto grid w-full max-w-[1240px] items-center gap-10 px-6 pb-14 pt-32 sm:px-10 sm:pt-40 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-14 lg:pb-20 lg:pt-44">
            <AnimateIn as="div" y={20}>
              <p
                className="inline-flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.22em] text-foreground-mid"
                style={{ fontFamily: "var(--font-mono), 'JetBrains Mono', monospace" }}
              >
                <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-primary" />
                TGlobal Blog
                <span aria-hidden className="h-px w-8 bg-foreground-mid/40" />
                New every week
              </p>
              <h1
                id="blog-title"
                className="mt-6 text-balance text-[clamp(44px,6.4vw,84px)] font-semibold leading-[0.98] tracking-[-0.045em] text-foreground"
              >
                Notes from the{" "}
                <em
                  className="font-normal italic text-[#6b5ce7]"
                  style={{ fontFamily: "var(--font-instrument-serif), Georgia, serif" }}
                >
                  build floor.
                </em>
              </h1>
              <p className="mt-6 max-w-[52ch] text-lg leading-[1.6] text-foreground-mid">{DESCRIPTION}</p>
              <ul
                aria-label="Blog at a glance"
                className="mt-8 flex list-none flex-wrap items-center gap-2 p-0 text-sm text-foreground-mid"
              >
                <li className="rounded-full border border-border/70 bg-white/80 px-3.5 py-1.5 backdrop-blur">
                  <strong className="font-semibold text-foreground">{posts.length}</strong> {posts.length === 1 ? "post" : "posts"}
                </li>
                <li className="rounded-full border border-border/70 bg-white/80 px-3.5 py-1.5 backdrop-blur">
                  <strong className="font-semibold text-foreground">{topicCount}</strong> {topicCount === 1 ? "topic" : "topics"}
                </li>
                <li>
                  <a
                    href="/blog/rss.xml"
                    className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-white/80 px-3.5 py-1.5 backdrop-blur transition-colors hover:border-primary/40 hover:text-primary focus-ring"
                  >
                    <Rss aria-hidden className="h-4 w-4" /> Subscribe via RSS
                  </a>
                </li>
              </ul>
            </AnimateIn>

            <AnimateIn as="div" y={28} delay={0.1} className="relative">
              <div aria-hidden className="absolute -inset-6 -z-10 rounded-[40px] bg-[#bd70f6]/20 blur-3xl" />
              <div className="blog-float overflow-hidden rounded-[28px] border border-white/70 bg-white p-2 shadow-[0_40px_90px_-40px_rgba(75,40,255,0.55)]">
                <Image
                  src="/blog/_art/hero.webp"
                  alt=""
                  width={1344}
                  height={768}
                  preload
                  unoptimized
                  sizes="(min-width: 1024px) 560px, 100vw"
                  className="aspect-[16/10] h-auto w-full rounded-[22px] object-cover"
                />
              </div>
            </AnimateIn>
          </div>
        </header>

        <div className="mx-auto w-full max-w-[1240px] px-6 pb-24 sm:px-10 lg:pb-32">
          {list.length > 0 ? (
            <BlogBrowser posts={list} />
          ) : (
            <p className="body-lg rounded-[24px] border border-border/60 bg-surface-alt p-10 text-center">
              The first post lands this week.
            </p>
          )}
        </div>

        <BlogCTA />
      </main>

      <Footer />
    </>
  );
}
