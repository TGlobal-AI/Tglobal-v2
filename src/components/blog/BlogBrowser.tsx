"use client";

import Link from "next/link";
import { useDeferredValue, useMemo, useState } from "react";
import { ArrowUpRight, Search, X } from "lucide-react";

import AccentTitle from "@/components/blog/AccentTitle";
import PostCover from "@/components/blog/PostCover";
import { AnimateIn } from "@/components/primitives";
import type { PostCoverImage } from "@/lib/blog";

/* The /blog list: search box + topic chips over a featured post and a
 * card grid. Everything is server-rendered with the full list (no
 * filter), so the page works and indexes without JS; typing or picking
 * a topic filters on the client. */

export interface BrowserPost {
  readonly slug: string;
  readonly title: string;
  readonly accent?: string;
  readonly description: string;
  readonly date: string;
  readonly dateLabel: string;
  readonly tags: readonly string[];
  readonly readingMinutes: number;
  readonly cover?: PostCoverImage;
}

const MONO = { fontFamily: "var(--font-mono), 'JetBrains Mono', monospace" } as const;
const ACCENT = "text-[#6b5ce7]";

function Meta({ post, className = "" }: { post: BrowserPost; className?: string }) {
  return (
    <p className={`flex flex-wrap items-center gap-x-2 text-[12px] tracking-[0.02em] text-tertiary ${className}`} style={MONO}>
      <time dateTime={post.date}>{post.dateLabel}</time>
      <span aria-hidden>·</span>
      <span>{post.readingMinutes} min read</span>
    </p>
  );
}

function Tags({ tags }: { tags: readonly string[] }) {
  return (
    <ul aria-label="Topics" className="flex list-none flex-wrap gap-1.5 p-0">
      {tags.slice(0, 2).map((t) => (
        <li
          key={t}
          className="inline-flex items-center gap-1.5 rounded-full bg-soft-lavender/60 px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.08em] text-primary"
        >
          {t}
        </li>
      ))}
    </ul>
  );
}

function FeaturedCard({ post }: { post: BrowserPost }) {
  return (
    <AnimateIn as="article" y={24}>
      <Link
        href={`/blog/${post.slug}`}
        className="group grid overflow-hidden rounded-[28px] border border-border/60 bg-white shadow-[0_30px_80px_-50px_rgba(75,40,255,0.45)] transition-shadow duration-500 focus-ring hover:shadow-[0_40px_90px_-40px_rgba(75,40,255,0.55)] lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]"
      >
        <div className="relative overflow-hidden">
          <PostCover
            post={post}
            preload
            poster
            radius="rounded-none"
            aspect="aspect-[16/9] lg:aspect-auto lg:h-full lg:min-h-[420px]"
            className="transition-transform duration-700 ease-out group-hover:scale-[1.02]"
            sizes="(min-width: 1024px) 700px, 100vw"
          />
          <span className="absolute right-4 top-4 z-20 inline-flex items-center gap-2 rounded-full bg-white/90 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-foreground shadow-sm backdrop-blur">
            <span aria-hidden className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" />
            Latest
          </span>
        </div>
        <div className="flex flex-col justify-center gap-5 p-6 sm:p-8 lg:p-10">
          <Tags tags={post.tags} />
          <h2 className="text-balance text-[clamp(28px,3vw,42px)] font-semibold leading-[1.08] tracking-[-0.035em] text-foreground">
            <AccentTitle title={post.title} accent={post.accent} accentClassName={ACCENT} />
          </h2>
          <p className="text-[16.5px] leading-[1.6] text-foreground-mid">{post.description}</p>
          <div className="mt-1 flex flex-wrap items-center justify-between gap-4 border-t border-border/60 pt-5">
            <Meta post={post} />
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-medium text-white transition-transform duration-300 group-hover:translate-x-0.5">
              Read the post <ArrowUpRight aria-hidden className="h-4 w-4" />
            </span>
          </div>
        </div>
      </Link>
    </AnimateIn>
  );
}

export function PostGridCard({ post, headingLevel = "h3" }: { post: BrowserPost; headingLevel?: "h2" | "h3" }) {
  const Heading = headingLevel;
  return (
    <AnimateIn as="article" y={20} className="h-full">
      <Link
        href={`/blog/${post.slug}`}
        className="group flex h-full flex-col overflow-hidden rounded-[24px] border border-border/60 bg-white transition-[transform,box-shadow] duration-500 focus-ring hover:-translate-y-1 hover:shadow-[0_30px_60px_-36px_rgba(75,40,255,0.5)]"
      >
        <PostCover
          post={post}
          poster
          radius="rounded-none"
          aspect="aspect-[16/9]"
          sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
        />
        <div className="flex flex-1 flex-col gap-3 p-5 sm:p-6">
          <Tags tags={post.tags} />
          <Heading className="text-balance text-[21px] font-semibold leading-[1.2] tracking-[-0.02em] text-foreground transition-colors group-hover:text-primary">
            <AccentTitle title={post.title} accent={post.accent} accentClassName={ACCENT} />
          </Heading>
          <p className="line-clamp-3 text-[15px] leading-[1.6] text-foreground-mid">{post.description}</p>
          <div className="mt-auto flex items-center justify-between pt-3">
            <Meta post={post} />
            <ArrowUpRight
              aria-hidden
              className="h-4 w-4 text-tertiary transition-[transform,color] duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary"
            />
          </div>
        </div>
      </Link>
    </AnimateIn>
  );
}

export default function BlogBrowser({ posts }: { posts: readonly BrowserPost[] }) {
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState<string | null>(null);
  const q = useDeferredValue(query.trim().toLowerCase());

  const topics = useMemo(() => {
    const count = new Map<string, number>();
    for (const p of posts) for (const t of p.tags) count.set(t, (count.get(t) ?? 0) + 1);
    return [...count.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  }, [posts]);

  const filtering = q !== "" || topic !== null;
  const shown = useMemo(
    () =>
      posts.filter(
        (p) =>
          (topic === null || p.tags.includes(topic)) &&
          (q === "" || `${p.title} ${p.description} ${p.tags.join(" ")}`.toLowerCase().includes(q)),
      ),
    [posts, q, topic],
  );

  const [featured, ...rest] = posts;
  const grid = filtering ? shown : rest;

  return (
    <div>
      {/* Search + topics */}
      <div className="flex flex-col gap-4 rounded-[24px] border border-border/60 bg-white/80 p-3 shadow-[0_20px_50px_-40px_rgba(75,40,255,0.5)] backdrop-blur sm:p-4 md:flex-row md:items-center">
        <label className="relative flex min-w-0 flex-1 items-center">
          <span className="sr-only">Search posts</span>
          <Search aria-hidden className="pointer-events-none absolute left-4 h-4 w-4 text-tertiary" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search posts…"
            className="h-12 w-full appearance-none rounded-full border border-border/70 bg-white pl-11 pr-10 [&::-webkit-search-cancel-button]:hidden [&::-webkit-search-cancel-button]:appearance-none text-[15px] text-foreground outline-none transition-[border-color,box-shadow] placeholder:text-tertiary focus:border-primary/60 focus:shadow-[0_0_0_4px_rgba(75,40,255,0.12)]"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-3 grid h-7 w-7 place-items-center rounded-full text-tertiary hover:bg-soft-lavender/60 hover:text-foreground focus-ring"
            >
              <X aria-hidden className="h-4 w-4" />
            </button>
          ) : null}
        </label>
        <div role="group" aria-label="Filter by topic" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 md:pb-0">
          {[["All", null] as const, ...topics.map(([t]) => [t, t] as const)].map(([label, value]) => {
            const active = topic === value;
            return (
              <button
                key={label}
                type="button"
                aria-pressed={active}
                onClick={() => setTopic(value)}
                className={`h-10 shrink-0 rounded-full px-4 text-sm font-medium transition-colors focus-ring ${
                  active
                    ? "bg-foreground text-white"
                    : "border border-border/70 bg-white text-foreground-mid hover:border-primary/40 hover:text-foreground"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <p aria-live="polite" className="sr-only">
        {filtering ? `${shown.length} ${shown.length === 1 ? "post" : "posts"} found` : ""}
      </p>

      {!filtering && featured ? (
        <div className="mt-8 sm:mt-10">
          <FeaturedCard post={featured} />
        </div>
      ) : null}

      {grid.length > 0 ? (
        <section aria-label={filtering ? "Matching posts" : "More posts"} className="mt-12 sm:mt-16">
          <div className="mb-6 flex items-center gap-4">
            <h2 className="text-[11px] font-medium uppercase tracking-[0.22em] text-foreground-mid" style={MONO}>
              {filtering ? `${shown.length} ${shown.length === 1 ? "result" : "results"}` : "More posts"}
            </h2>
            <span aria-hidden className="h-px flex-1 bg-border" />
          </div>
          <ul className="grid list-none grid-cols-1 gap-6 p-0 sm:grid-cols-2 lg:grid-cols-3">
            {grid.map((post) => (
              <li key={post.slug}>
                <PostGridCard post={post} />
              </li>
            ))}
          </ul>
        </section>
      ) : filtering ? (
        <div className="mt-10 rounded-[24px] border border-dashed border-border bg-surface-alt/50 px-6 py-14 text-center">
          <p className="text-lg font-medium text-foreground">No posts match that yet.</p>
          <p className="mt-2 text-foreground-mid">Try another word, or clear the filters.</p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setTopic(null);
            }}
            className="pill pill-soft focus-ring mt-6"
          >
            Show all posts
          </button>
        </div>
      ) : null}
    </div>
  );
}
