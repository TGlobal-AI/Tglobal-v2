import type { Metadata } from "next";
import { Rss } from "lucide-react";

import BlogCTA from "@/components/blog/BlogCTA";
import PostRow from "@/components/blog/PostRow";
import { AnimateIn } from "@/components/primitives";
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
 * Editorial layout: a plain white page with one big violet "Blog"
 * title, then one row per post (words left, wide cover right), then
 * the MeshGradient CTA bookend before the footer. Every title, date
 * and summary is SSR text (§VIII.2).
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

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
      <Navbar theme="light" />

      <main id="main-content" tabIndex={-1} className="relative isolate flex-1 bg-white">
        <div className="mx-auto w-full max-w-[1080px] px-6 pb-24 pt-32 sm:px-10 sm:pt-40 lg:pb-32 lg:pt-44">
          <AnimateIn as="section" y={20} className="mb-14 sm:mb-20">
            <h1
              id="blog-title"
              className="inline-block bg-gradient-to-r from-[#4b28ff] via-[#6b5ce7] to-[#bd70f6] bg-clip-text pb-2 pr-1 text-[clamp(48px,7vw,80px)] font-semibold leading-[1] tracking-[-0.045em] text-transparent"
            >
              Blog
            </h1>
            <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <p className="max-w-[56ch] text-[17px] leading-[1.6] text-foreground-mid sm:text-lg">{DESCRIPTION}</p>
              <a
                href="/blog/rss.xml"
                className="inline-flex shrink-0 items-center gap-2 text-sm font-medium text-foreground-mid transition-colors hover:text-primary focus-ring"
              >
                <Rss aria-hidden className="h-4 w-4" /> RSS
              </a>
            </div>
          </AnimateIn>

          {posts.length > 0 ? (
            <ul aria-label="All posts" className="flex list-none flex-col gap-14 p-0 sm:gap-16 md:gap-10">
              {posts.map((post, i) => (
                <li key={post.slug} className={i > 0 ? "border-t border-border/50 pt-14 sm:pt-16 md:pt-10" : undefined}>
                  <PostRow post={post} preload={i === 0} />
                </li>
              ))}
            </ul>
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
