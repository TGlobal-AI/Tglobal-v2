import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronDown } from "lucide-react";

import AboutCard from "@/components/blog/AboutCard";
import AccentTitle from "@/components/blog/AccentTitle";
import BackToTop from "@/components/blog/BackToTop";
import { PostGridCard, type BrowserPost } from "@/components/blog/BlogBrowser";
import BlogCTA from "@/components/blog/BlogCTA";
import BlogFigureView from "@/components/blog/figures/BlogFigureView";
import PostCover from "@/components/blog/PostCover";
import ShareButtons from "@/components/blog/ShareButtons";
import LogoMark from "@/components/primitives/LogoMark";
import PostToc from "@/components/blog/PostToc";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { AnimateIn, ScrollProgress } from "@/components/primitives";
import {
  BLOG_URL,
  formatPostDate,
  getAllPosts,
  getPostBySlug,
  getRelatedPosts,
  type PostMeta,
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

const MONO = { fontFamily: "var(--font-mono), 'JetBrains Mono', monospace" } as const;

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

function toCard(p: PostMeta): BrowserPost {
  return {
    slug: p.slug,
    title: p.title,
    accent: p.accent,
    description: p.description,
    date: p.date,
    dateLabel: formatPostDate(p.date),
    tags: p.tags,
    readingMinutes: p.readingMinutes,
    cover: p.cover,
  };
}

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

  const related = getRelatedPosts(post, 3);
  const url = `${BLOG_URL}/${post.slug}`;
  /* Newest first: "newer" is the one before this post, "older" after. */
  const all = getAllPosts();
  const at = all.findIndex((p) => p.slug === post.slug);
  const older = at >= 0 ? all[at + 1] : undefined;
  const newer = at > 0 ? all[at - 1] : undefined;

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

      <main id="main-content" tabIndex={-1} className="relative isolate flex-1 bg-white">
        <article aria-labelledby="post-title">
          {/* Header on the lavender wash used across the site. */}
          <header className="relative overflow-hidden">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 -z-10"
              style={{
                background:
                  "radial-gradient(ellipse 60% 70% at 90% 10%, rgba(189,112,246,0.2), transparent 70%), radial-gradient(ellipse 50% 60% at 0% 0%, rgba(75,40,255,0.1), transparent 70%), linear-gradient(180deg, #f7f4ff 0%, #ffffff 100%)",
              }}
            />
            <AnimateIn as="div" y={20} className="mx-auto w-full max-w-[1000px] px-6 pb-12 pt-32 text-center sm:px-10 sm:pt-40 lg:pt-44">
              <nav aria-label="Breadcrumb" className="flex justify-center">
                <ol className="flex list-none flex-wrap items-center gap-2 p-0 text-sm text-foreground-mid">
                  <li>
                    <Link href="/blog" className="transition-colors hover:text-primary focus-ring">
                      Blog
                    </Link>
                  </li>
                  {post.tags.map((tag) => (
                    <li key={tag} className="flex items-center gap-2">
                      <span aria-hidden className="text-border">/</span>
                      <span className="rounded-full bg-soft-lavender/60 px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-[0.08em] text-primary">
                        {tag}
                      </span>
                    </li>
                  ))}
                </ol>
              </nav>
              <h1
                id="post-title"
                className="mx-auto mt-6 max-w-[22ch] text-balance text-[clamp(36px,5.4vw,64px)] font-semibold leading-[1.04] tracking-[-0.04em] text-foreground"
              >
                <AccentTitle title={post.title} accent={post.accent} accentClassName="text-[#6b5ce7]" />
              </h1>
              <p className="mx-auto mt-6 max-w-[60ch] text-lg leading-[1.6] text-foreground-mid sm:text-xl">{post.description}</p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-4">
                <div className="flex items-center gap-3 text-left">
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-foreground text-white">
                    <LogoMark size={18} showWord={false} />
                  </span>
                  <span className="leading-tight">
                    <span className="block text-sm font-semibold text-foreground">{post.author}</span>
                    <span className="block text-[13px] text-foreground-mid">
                      <time dateTime={post.date}>{formatPostDate(post.date)}</time> · {post.readingMinutes} min read
                    </span>
                  </span>
                </div>
                <span aria-hidden className="hidden h-8 w-px bg-border sm:block" />
                <ShareButtons url={url} title={post.title} />
              </div>
            </AnimateIn>
          </header>

          <AnimateIn as="div" y={28} delay={0.08} className="mx-auto w-full max-w-[1180px] px-6 sm:px-10">
            <figure className="m-0">
              <div className="rounded-[30px] border border-white bg-white p-1.5 shadow-[0_40px_90px_-45px_rgba(75,40,255,0.55)] sm:p-2">
                <PostCover post={post} preload poster radius="rounded-[24px]" aspect="aspect-[16/9]" sizes="(min-width: 1180px) 1120px, 100vw" />
              </div>
              {post.cover ? (
                <figcaption className="mt-3 text-center text-[11px] tracking-[0.06em] text-tertiary" style={MONO}>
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
          </AnimateIn>

          <div className="mx-auto w-full max-w-[1180px] px-6 pb-16 pt-12 sm:px-10 sm:pt-16 lg:grid lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-16 xl:gap-20">
            <div className="min-w-0">
              {/* Phones and tablets: contents as a tap-to-open list. */}
              {post.toc.length >= 3 ? (
                <details className="group mb-10 rounded-[20px] border border-border/70 bg-surface-alt/60 lg:hidden">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 text-sm font-semibold text-foreground focus-ring [&::-webkit-details-marker]:hidden">
                    On this page
                    <ChevronDown aria-hidden className="h-4 w-4 text-foreground-mid transition-transform group-open:rotate-180" />
                  </summary>
                  <ol className="list-none space-y-1 border-t border-border/60 p-3">
                    {post.toc.map((entry) => (
                      <li key={entry.id}>
                        <a
                          href={`#${entry.id}`}
                          className="block rounded-lg px-3 py-2 text-[15px] text-foreground-mid hover:bg-white hover:text-foreground focus-ring"
                        >
                          {entry.text}
                        </a>
                      </li>
                    ))}
                  </ol>
                </details>
              ) : null}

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
                  <div key={i} className="my-14">
                    <BlogFigureView figure={segment.figure} />
                  </div>
                ),
              )}

              {/* End of post: topics + share again, while the reader is here. */}
              <div className="mt-16 flex flex-col gap-6 rounded-[24px] border border-border/60 bg-gradient-to-br from-white to-[#f6f3ff] p-6 sm:flex-row sm:items-center sm:justify-between">
                {post.tags.length > 0 ? (
                  <ul aria-label="Topics" className="flex list-none flex-wrap gap-2 p-0">
                    {post.tags.map((tag) => (
                      <li
                        key={tag}
                        className="inline-flex items-center gap-2 rounded-full border border-border/60 bg-white px-3 py-1 text-xs font-medium uppercase tracking-[0.06em] text-foreground/80"
                      >
                        <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-primary" />
                        {tag}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <span />
                )}
                <ShareButtons url={url} title={post.title} label="Found it useful? Share" />
              </div>

              {newer || older ? (
                <nav aria-label="More posts" className="mt-8 grid gap-4 sm:grid-cols-2">
                  {older ? (
                    <Link
                      href={`/blog/${older.slug}`}
                      className="group rounded-[20px] border border-border/60 p-5 transition-colors hover:border-primary/40 focus-ring"
                    >
                      <span className="text-[12px] text-tertiary" style={MONO}>← Previous post</span>
                      <span className="mt-2 block font-semibold leading-snug text-foreground group-hover:text-primary">{older.title}</span>
                    </Link>
                  ) : (
                    <span className="hidden sm:block" />
                  )}
                  {newer ? (
                    <Link
                      href={`/blog/${newer.slug}`}
                      className="group rounded-[20px] border border-border/60 p-5 text-right transition-colors hover:border-primary/40 focus-ring"
                    >
                      <span className="text-[12px] text-tertiary" style={MONO}>Next post →</span>
                      <span className="mt-2 block font-semibold leading-snug text-foreground group-hover:text-primary">{newer.title}</span>
                    </Link>
                  ) : null}
                </nav>
              ) : null}
            </div>

            <div className="mt-12 flex flex-col gap-5 lg:sticky lg:top-28 lg:mt-0 lg:self-start">
              {post.toc.length >= 3 ? (
                <div className="hidden lg:block">
                  <PostToc entries={post.toc} />
                </div>
              ) : null}
              <AboutCard />
            </div>
          </div>
        </article>

        {related.length > 0 ? (
          <section aria-labelledby="related-title" className="mx-auto w-full max-w-[1180px] px-6 pb-24 pt-8 sm:px-10">
            <div className="mb-8 flex items-end justify-between gap-4 border-t border-border/60 pt-12">
              <h2 id="related-title" className="text-[clamp(28px,3vw,40px)] font-semibold tracking-[-0.035em] text-foreground">
                Keep{" "}
                <em className="font-normal italic text-[#6b5ce7]" style={{ fontFamily: "var(--font-instrument-serif), Georgia, serif" }}>
                  reading
                </em>
              </h2>
              <Link href="/blog" className="text-sm font-medium text-primary hover:underline focus-ring">
                All posts →
              </Link>
            </div>
            <ul className="grid list-none grid-cols-1 gap-6 p-0 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((r) => (
                <li key={r.slug}>
                  <PostGridCard post={toCard(r)} />
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <BlogCTA />
      </main>

      <Footer />
      <BackToTop />
    </>
  );
}
