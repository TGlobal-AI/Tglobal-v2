import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import BlogCTA from "@/components/blog/BlogCTA";
import BlogHero from "@/components/blog/BlogHero";
import BlogFigureView from "@/components/blog/figures/BlogFigureView";
import PostCard from "@/components/blog/PostCard";
import PostCover from "@/components/blog/PostCover";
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

      <main id="main-content" tabIndex={-1} className="relative isolate flex-1 bg-white">
        <article aria-labelledby="post-title">
          <BlogHero
            id="post-title"
            size="post"
            title={post.title}
            accent={post.accent}
            eyebrow={
              <>
                <Link href="/blog" className="transition-colors hover:text-primary focus-ring">
                  <span aria-hidden>←</span> All posts
                </Link>
                <span aria-hidden className="h-px w-8 bg-foreground-mid/40" />
                <span>{post.tags[0] ?? "Notes"}</span>
              </>
            }
          >
            <p className="mt-7 max-w-[60ch] text-balance text-base leading-[1.55] text-foreground-mid sm:mt-9 sm:text-lg lg:text-xl">
              {post.description}
            </p>
            <ul
              aria-label="About this post"
              className="mt-8 flex list-none flex-wrap items-center justify-center gap-2 p-0 text-[11px] uppercase tracking-[0.14em] text-foreground-mid"
              style={MONO}
            >
              <li className="rounded-full border border-border/70 bg-white/70 px-3 py-1.5 backdrop-blur">
                <time dateTime={post.date}>{formatPostDate(post.date)}</time>
              </li>
              <li className="rounded-full border border-border/70 bg-white/70 px-3 py-1.5 backdrop-blur">
                {post.readingMinutes} min read
              </li>
              <li className="rounded-full border border-border/70 bg-white/70 px-3 py-1.5 backdrop-blur">{post.author}</li>
            </ul>
          </BlogHero>

          {/* Cover overlaps the hero's white fade, like a card set on the wash. */}
          <AnimateIn y={32} duration={0.9} className="relative z-10 mx-auto -mt-28 w-full max-w-[1180px] px-6 sm:-mt-36 sm:px-10">
            <figure className="m-0">
              <div className="rounded-[32px] bg-white p-2 shadow-[0_30px_80px_-30px_rgba(75,40,255,0.35)] sm:p-3">
                <PostCover
                  post={post}
                  preload
                  radius="rounded-[24px]"
                  aspect="aspect-[16/10] lg:aspect-[21/10]"
                  sizes="(min-width: 1200px) 1140px, 100vw"
                />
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

          <div className="mx-auto w-full max-w-[1180px] px-6 pb-16 pt-14 sm:px-10 sm:pt-20 lg:grid lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-16">
            {post.toc.length >= 3 ? (
              <div className="mb-12 lg:sticky lg:top-28 lg:mb-0 lg:self-start">
                <PostToc entries={post.toc} />
              </div>
            ) : (
              <div aria-hidden className="hidden lg:block" />
            )}

            <div className="min-w-0">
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
                  <div key={i} className="my-14 max-w-[76ch]">
                    <BlogFigureView figure={segment.figure} />
                  </div>
                ),
              )}

              {post.tags.length > 0 ? (
                <ul aria-label="Tags" className="mt-16 flex max-w-[68ch] list-none flex-wrap gap-2 border-t border-border/60 p-0 pt-8">
                  {post.tags.map((tag) => (
                    <li
                      key={tag}
                      className="inline-flex items-center gap-2 rounded-full border border-border/60 px-3 py-1 text-xs font-medium uppercase tracking-[0.06em] text-foreground/80"
                    >
                      <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-primary" />
                      {tag}
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </div>
        </article>

        {related.length > 0 ? (
          <section aria-labelledby="related-title" className="mx-auto w-full max-w-[1280px] px-6 pb-8 pt-8 sm:px-8 lg:px-14">
            <div className="mb-8 flex items-center gap-4 sm:mb-10">
              <h2 id="related-title" className="text-[11px] font-medium uppercase tracking-[0.22em] text-foreground-mid" style={MONO}>
                Keep reading
              </h2>
              <span aria-hidden className="h-px flex-1 bg-border" />
            </div>
            <ul className="grid list-none grid-cols-1 gap-6 p-0 md:grid-cols-2">
              {related.map((r, i) => (
                <li key={r.slug}>
                  <PostCard post={r} headingLevel="h3" delay={(i % 2) * 0.08} />
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <BlogCTA />
      </main>

      <Footer />
    </>
  );
}
