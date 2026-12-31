import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import AboutCard from "@/components/blog/AboutCard";
import AccentTitle from "@/components/blog/AccentTitle";
import BlogCTA from "@/components/blog/BlogCTA";
import BlogFigureView from "@/components/blog/figures/BlogFigureView";
import PostCover from "@/components/blog/PostCover";
import PostRow from "@/components/blog/PostRow";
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
        <article aria-labelledby="post-title" className="mx-auto w-full max-w-[1120px] px-6 pb-16 pt-32 sm:px-10 sm:pt-40 lg:pt-44">
          {/* Header: plain editorial stack, left-aligned like the index. */}
          <AnimateIn as="div" y={20} className="max-w-[880px]">
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] tracking-[0.04em] text-tertiary" style={MONO}>
              <Link href="/blog" className="text-foreground-mid transition-colors hover:text-primary focus-ring">
                <span aria-hidden>←</span> All posts
              </Link>
              <span aria-hidden className="text-border">/</span>
              <time dateTime={post.date}>{formatPostDate(post.date)}</time>
              <span aria-hidden className="text-border">/</span>
              <span>{post.readingMinutes} min read</span>
              <span aria-hidden className="text-border">/</span>
              <span>{post.author}</span>
            </p>
            <h1
              id="post-title"
              className="mt-5 text-balance text-[clamp(34px,5vw,56px)] font-semibold leading-[1.05] tracking-[-0.04em] text-foreground"
            >
              <AccentTitle title={post.title} accent={post.accent} accentClassName="text-[#6b5ce7]" />
            </h1>
            <p className="mt-5 max-w-[64ch] text-lg leading-[1.6] text-foreground-mid sm:text-xl">{post.description}</p>
          </AnimateIn>

          <AnimateIn as="div" y={28} delay={0.08} className="mt-10 sm:mt-12">
            <figure className="m-0">
              <PostCover
                post={post}
                preload
                aspect="aspect-[16/9]"
                sizes="(min-width: 1120px) 1040px, 100vw"
              />
              {post.cover ? (
                <figcaption className="mt-3 text-[11px] tracking-[0.06em] text-tertiary" style={MONO}>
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

          {/* Body left, sticky About + contents card right (stacks below on phones). */}
          <div className="mt-14 sm:mt-16 lg:grid lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-16 xl:gap-20">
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
                  <div key={i} className="my-14">
                    <BlogFigureView figure={segment.figure} />
                  </div>
                ),
              )}

              {post.tags.length > 0 ? (
                <ul aria-label="Tags" className="mt-16 flex list-none flex-wrap gap-2 border-t border-border/60 p-0 pt-8">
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

            <div className="mt-14 flex flex-col gap-6 lg:sticky lg:top-28 lg:mt-0 lg:self-start">
              <AboutCard />
              {post.toc.length >= 3 ? (
                <div className="hidden lg:block">
                  <PostToc entries={post.toc} />
                </div>
              ) : null}
            </div>
          </div>
        </article>

        {related.length > 0 ? (
          <section aria-labelledby="related-title" className="mx-auto w-full max-w-[1120px] px-6 pb-24 pt-8 sm:px-10">
            <h2
              id="related-title"
              className="mb-10 border-t border-border/60 pt-12 text-[clamp(28px,3vw,40px)] font-semibold tracking-[-0.035em] text-foreground"
            >
              More from the <em className="font-normal italic text-[#6b5ce7]" style={{ fontFamily: "var(--font-instrument-serif), Georgia, serif" }}>blog</em>
            </h2>
            <ul className="flex list-none flex-col gap-12 p-0">
              {related.map((r) => (
                <li key={r.slug}>
                  <PostRow post={r} headingLevel="h3" />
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
