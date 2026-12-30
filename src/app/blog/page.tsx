import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import AccentTitle from "@/components/blog/AccentTitle";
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
 * Layout: the /privacy lavender wash (DESIGN.md §1.3) for the hero, then
 * an editorial list separated by rules, not cards (anti-card rule).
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

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
      <Navbar theme="light" />

      <main id="main-content" tabIndex={-1} className="relative isolate flex-1">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[720px]"
          style={{
            background:
              "radial-gradient(ellipse 70% 60% at 50% 12%, rgba(189,112,246,0.18) 0%, rgba(75,40,255,0.06) 38%, transparent 72%), linear-gradient(180deg, #ffffff 0%, #faf6ff 60%, #ffffff 100%)",
          }}
        />

        <section
          aria-labelledby="blog-title"
          className="mx-auto w-full max-w-[1280px] px-6 pt-28 pb-14 sm:px-10 sm:pt-32 sm:pb-20 lg:px-14 lg:pt-40"
        >
          <p className="eyebrow">Blog</p>
          <h1 id="blog-title" className="display-xl mt-4 max-w-[14ch]">
            <AccentTitle title="Notes from the build floor." accent="build floor." />
          </h1>
          <p className="body-lg mt-6 max-w-[60ch]">{DESCRIPTION}</p>
          <p className="mt-6">
            <a
              href="/blog/rss.xml"
              className="editorial-label text-foreground-mid transition-colors hover:text-primary focus-ring"
            >
              RSS feed <ArrowUpRight aria-hidden className="h-3.5 w-3.5" />
            </a>
          </p>
        </section>

        <section aria-label="All posts" className="mx-auto w-full max-w-[1280px] px-6 pb-24 sm:px-10 sm:pb-32 lg:px-14">
          {posts.length === 0 ? (
            <p className="body-lg border-t border-border pt-10">The first post lands this week.</p>
          ) : (
            <ol className="list-none p-0">
              {posts.map((post, idx) => (
                <li key={post.slug} className="border-t border-border last:border-b">
                  <Link
                    href={`/blog/${post.slug}`}
                    className="group grid grid-cols-1 gap-4 py-10 focus-ring sm:py-12 lg:grid-cols-12 lg:gap-12"
                  >
                    <div className="flex flex-col gap-2 lg:col-span-3">
                      <span className="editorial-label text-tertiary">
                        <span className="tabular-nums">{String(posts.length - idx).padStart(2, "0")}</span>
                        <time dateTime={post.date}>{formatPostDate(post.date)}</time>
                      </span>
                      <span className="font-mono text-[12px] text-tertiary">
                        {post.readingMinutes} min read
                      </span>
                    </div>
                    <div className="lg:col-span-8">
                      <h2
                        className={
                          idx === 0
                            ? "display-md transition-colors group-hover:text-primary"
                            : "text-[24px] font-medium leading-[1.2] tracking-[-0.03em] text-foreground transition-colors group-hover:text-primary sm:text-[28px]"
                        }
                      >
                        <AccentTitle title={post.title} accent={post.accent} />
                      </h2>
                      <p className="body-md mt-4 max-w-[62ch]">{post.description}</p>
                      {post.tags.length > 0 ? (
                        <p className="mt-5 font-mono text-[12px] uppercase tracking-[0.14em] text-tertiary">
                          {post.tags.join(" · ")}
                        </p>
                      ) : null}
                    </div>
                    <span
                      aria-hidden
                      className="hidden h-12 w-12 items-center justify-center self-start justify-self-end rounded-full border border-border text-foreground transition-colors group-hover:border-primary group-hover:bg-primary group-hover:text-white lg:col-span-1 lg:flex"
                    >
                      <ArrowUpRight className="h-5 w-5" />
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          )}
        </section>
      </main>

      <Footer />
    </>
  );
}
