import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Rss } from "lucide-react";

import BlogCTA from "@/components/blog/BlogCTA";
import BlogHero from "@/components/blog/BlogHero";
import PostCard from "@/components/blog/PostCard";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { BLOG_URL, getAllPosts } from "@/lib/blog";

/**
 * /blog — index of posts, newest first.
 *
 * Server component, fully static: the list is read from
 * content/blog/posts at build time (see src/lib/blog.ts). A new post
 * appears here on the next deploy of `main`.
 *
 * Layout follows /work: the shared lavender MeshGradient hero, the
 * newest post as a wide MagicCard, older posts in a two-up grid of the
 * same cards, and the MeshGradient CTA bookend before the footer.
 * Every title, date and summary is SSR text (§VIII.2).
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

  const [featured, ...rest] = posts;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
      <Navbar theme="light" />

      <main id="main-content" tabIndex={-1} className="relative isolate flex-1 bg-white">
        <BlogHero
          id="blog-title"
          title="Notes from the build floor."
          accent="build floor."
          eyebrow={
            <>
              <span>TGlobal Blog</span>
              <span aria-hidden className="h-px w-8 bg-foreground-mid/40" />
              <span>Weekly</span>
            </>
          }
        >
          <p className="mt-7 max-w-[58ch] text-balance text-base leading-[1.55] text-foreground-mid sm:mt-9 sm:text-lg lg:text-xl">
            {DESCRIPTION}
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            {featured ? (
              <Link href={`/blog/${featured.slug}`} className="pill pill-primary focus-ring">
                Read the latest <ArrowRight aria-hidden className="h-4 w-4" />
              </Link>
            ) : null}
            <a href="/blog/rss.xml" className="pill pill-soft focus-ring">
              <Rss aria-hidden className="h-4 w-4" /> RSS feed
            </a>
          </div>
        </BlogHero>

        <section aria-label="All posts" className="relative mx-auto w-full max-w-[1280px] px-6 pb-8 sm:px-8 lg:px-14">
          {featured ? (
            <>
              <div className="mb-8 flex items-center gap-4 sm:mb-10">
                <p
                  className="text-[11px] font-medium uppercase tracking-[0.22em] text-foreground-mid"
                  style={{ fontFamily: "var(--font-mono), 'JetBrains Mono', monospace" }}
                >
                  Latest
                </p>
                <span aria-hidden className="h-px flex-1 bg-border" />
                <p
                  className="text-[11px] font-medium uppercase tracking-[0.22em] text-tertiary tabular-nums"
                  style={{ fontFamily: "var(--font-mono), 'JetBrains Mono', monospace" }}
                >
                  {posts.length} {posts.length === 1 ? "post" : "posts"}
                </p>
              </div>
              <PostCard post={featured} featured preload />
              {rest.length > 0 ? (
                <ul className="mt-6 grid list-none grid-cols-1 gap-6 p-0 md:grid-cols-2">
                  {rest.map((post, i) => (
                    <li key={post.slug}>
                      <PostCard post={post} delay={(i % 2) * 0.08} />
                    </li>
                  ))}
                </ul>
              ) : null}
            </>
          ) : (
            <p className="body-lg rounded-[28px] border border-border/60 bg-surface-alt p-10 text-center">
              The first post lands this week.
            </p>
          )}
        </section>

        <BlogCTA />
      </main>

      <Footer />
    </>
  );
}
