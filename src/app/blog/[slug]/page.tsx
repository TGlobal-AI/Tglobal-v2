import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";

import AccentTitle from "@/components/blog/AccentTitle";
import BlogFigureView from "@/components/blog/figures/BlogFigureView";
import PostCover from "@/components/blog/PostCover";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { ScrollProgress } from "@/components/primitives";
import {
  BLOG_URL,
  formatPostDate,
  getAllPosts,
  getPostBySlug,
  getRelatedPosts,
} from "@/lib/blog";

/**
 * /blog/[slug] — one post.
 *
 * Fully static: generateStaticParams lists every public post and
 * `dynamicParams = false` makes any other slug a 404 instead of an
 * on-demand render (which would try to read content/ at request time,
 * and there is no content/ folder in production).
 *
 * The post body is HTML rendered from the repo's own Markdown at build
 * time (src/lib/blog.ts). It is authored and reviewed in git, never
 * user input, so dangerouslySetInnerHTML carries the same trust as the
 * /privacy page's inline-HTML content.
 */

export const dynamicParams = false;

/* Share image: every post uses the static /blog card. A per-post
   generated image would be a Node.js route under a dynamic segment,
   which Cloudflare Pages (next-on-pages) refuses to build ("not
   configured to run with the Edge Runtime"), and it can't move to the
   Edge runtime because it reads post files from disk. Set explicitly
   because a child route that defines `openGraph` without `images`
   loses the inherited card. */
const BLOG_OG_IMAGE = {
  url: "/blog/opengraph-image",
  width: 1200,
  height: 630,
  alt: "TGlobal Blog: notes from the build floor.",
} as const;

interface PageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getAllPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) return { title: "Post not found" };
  const url = `${BLOG_URL}/${post.slug}`;
  return {
    /* Plain title: the root layout template appends " · TGlobal". */
    title: post.title,
    description: post.description,
    authors: [{ name: post.author }],
    keywords: [...post.tags],
    alternates: {
      canonical: url,
      types: { "application/rss+xml": [{ url: "/blog/rss.xml", title: "TGlobal Blog" }] },
    },
    openGraph: {
      type: "article",
      url,
      siteName: "TGlobal",
      title: post.title,
      description: post.description,
      publishedTime: post.date,
      modifiedTime: post.updated,
      authors: [post.author],
      tags: [...post.tags],
      images: [BLOG_OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.description,
      images: [BLOG_OG_IMAGE.url],
    },
  };
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) notFound();

  const related = getRelatedPosts(post);
  const url = `${BLOG_URL}/${post.slug}`;

  const article = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    url,
    mainEntityOfPage: url,
    datePublished: post.date,
    dateModified: post.updated,
    keywords: post.tags.join(", "),
    image: `https://tglobal.in${BLOG_OG_IMAGE.url}`,
    author: { "@type": post.author === "TGlobal" ? "Organization" : "Person", name: post.author },
    publisher: { "@type": "Organization", name: "TGlobal", url: "https://tglobal.in" },
  };
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://tglobal.in" },
      { "@type": "ListItem", position: 2, name: "Blog", item: BLOG_URL },
      { "@type": "ListItem", position: 3, name: post.title, item: url },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(article) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
      <ScrollProgress />
      <Navbar theme="light" />

      <main id="main-content" tabIndex={-1} className="relative isolate flex-1">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[640px]"
          style={{
            background:
              "radial-gradient(ellipse 70% 60% at 50% 12%, rgba(189,112,246,0.16) 0%, rgba(75,40,255,0.05) 38%, transparent 72%), linear-gradient(180deg, #ffffff 0%, #faf6ff 60%, #ffffff 100%)",
          }}
        />

        <article aria-labelledby="post-title">
          <header className="mx-auto w-full max-w-[1280px] px-6 pt-28 pb-12 sm:px-10 sm:pt-32 sm:pb-16 lg:px-14 lg:pt-40">
            <Link
              href="/blog"
              className="editorial-label text-foreground-mid transition-colors hover:text-primary focus-ring"
            >
              <span aria-hidden>←</span> All posts
            </Link>
            <h1 id="post-title" className="display-lg mt-8 max-w-[22ch]">
              <AccentTitle title={post.title} accent={post.accent} />
            </h1>
            <p className="body-lg mt-6 max-w-[62ch]">{post.description}</p>
            <p className="editorial-label mt-8 flex-wrap text-tertiary">
              <time dateTime={post.date}>{formatPostDate(post.date)}</time>
              <span aria-hidden>·</span>
              <span>{post.readingMinutes} min read</span>
              <span aria-hidden>·</span>
              <span>{post.author}</span>
            </p>
          </header>

          <div className="mx-auto w-full max-w-[1280px] px-6 pb-20 sm:px-10 sm:pb-28 lg:grid lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-16 lg:px-14">
            {post.toc.length >= 3 ? (
              <aside
                aria-label="On this page"
                className="mb-12 border-y border-border py-6 lg:sticky lg:top-24 lg:mb-0 lg:self-start lg:border-0 lg:py-0"
              >
                <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-tertiary">
                  On this page
                </p>
                <ol className="mt-4 list-none space-y-2 p-0">
                  {post.toc.map((entry, idx) => (
                    <li key={entry.id}>
                      <a
                        href={`#${entry.id}`}
                        className="flex gap-2 text-[13.5px] leading-snug text-muted transition-colors hover:text-foreground focus-ring"
                      >
                        <span aria-hidden className="w-5 shrink-0 font-mono text-[11px] leading-[1.6] text-tertiary tabular-nums">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        {entry.text}
                      </a>
                    </li>
                  ))}
                </ol>
              </aside>
            ) : (
              <div aria-hidden className="hidden lg:block" />
            )}

            <div className="min-w-0">
              <figure className="mb-12 max-w-[68ch]">
                <PostCover post={post} preload sizes="(min-width: 1024px) 760px, 100vw" />
                {post.cover ? (
                  <figcaption className="mt-3 font-mono text-[11px] tracking-[0.06em] text-tertiary">
                    {post.cover.creditUrl ? (
                      <a href={post.cover.creditUrl} target="_blank" rel="noopener noreferrer" className="hover:text-primary focus-ring">
                        {post.cover.credit}
                      </a>
                    ) : (
                      post.cover.credit
                    )}
                  </figcaption>
                ) : null}
              </figure>

              {/* The body alternates Markdown HTML runs with ```viz
                  figures (see PostSegment in src/lib/blog.ts). */}
              {post.segments.map((segment, i) =>
                segment.kind === "html" ? (
                  <div
                    key={i}
                    className="prose-blog max-w-[68ch]"
                    dangerouslySetInnerHTML={{ __html: segment.html }}
                  />
                ) : (
                  <div key={i} className="my-12 max-w-[68ch]">
                    <BlogFigureView figure={segment.figure} />
                  </div>
                ),
              )}

              {post.tags.length > 0 ? (
                <p className="mt-14 max-w-[68ch] border-t border-border pt-8 font-mono text-[12px] uppercase tracking-[0.14em] text-tertiary">
                  {post.tags.join(" · ")}
                </p>
              ) : null}

              <aside
                aria-labelledby="post-cta"
                className="mt-14 max-w-[68ch] rounded-[28px] p-px"
                style={{
                  background:
                    "linear-gradient(135deg, rgba(75,40,255,0.32) 0%, rgba(197,186,255,0.45) 35%, rgba(244,225,252,0.55) 65%, rgba(75,40,255,0.10) 100%)",
                }}
              >
                <div className="rounded-[27px] bg-white/90 p-7 sm:p-9">
                  <h2 id="post-cta" className="text-[22px] font-medium leading-tight tracking-[-0.02em] text-foreground sm:text-[26px]">
                    Have a build this applies to?
                  </h2>
                  <p className="body-md mt-3">
                    Book a 30-minute call. You get a one-page sprint plan back within 48 hours: fixed cost, fixed deadline, fixed scope.
                  </p>
                  <a href="#book-a-call" className="pill pill-primary focus-ring mt-6 inline-flex">
                    Book a call <ArrowUpRight aria-hidden className="h-4 w-4" />
                  </a>
                </div>
              </aside>
            </div>
          </div>
        </article>

        {related.length > 0 ? (
          <section aria-labelledby="related-title" className="border-t border-border bg-surface-alt">
            <div className="mx-auto w-full max-w-[1280px] px-6 py-16 sm:px-10 sm:py-20 lg:px-14">
              <h2 id="related-title" className="font-mono text-[12px] font-medium uppercase tracking-[0.16em] text-tertiary">
                Keep reading
              </h2>
              <ul className="mt-8 grid list-none grid-cols-1 gap-10 p-0 md:grid-cols-2">
                {related.map((r) => (
                  <li key={r.slug}>
                    <Link href={`/blog/${r.slug}`} className="group block focus-ring">
                      <PostCover post={r} sizes="(min-width: 768px) 560px, 100vw" className="mb-5 transition-transform duration-300 group-hover:-translate-y-0.5" />
                      <time dateTime={r.date} className="font-mono text-[12px] text-tertiary">
                        {formatPostDate(r.date)}
                      </time>
                      <p className="mt-3 text-[22px] font-medium leading-tight tracking-[-0.02em] text-foreground transition-colors group-hover:text-primary">
                        <AccentTitle title={r.title} accent={r.accent} />
                      </p>
                      <p className="body-sm mt-3">{r.description}</p>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ) : null}
      </main>

      <Footer />
    </>
  );
}
