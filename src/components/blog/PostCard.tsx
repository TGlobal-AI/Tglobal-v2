import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import AccentTitle from "@/components/blog/AccentTitle";
import PostCover from "@/components/blog/PostCover";
import { AnimateIn, MagicCard } from "@/components/primitives";
import { formatPostDate, type PostMeta } from "@/lib/blog";

/**
 * PostCard — one post as a tile, built like the /work project cards:
 * MagicCard surface (cursor-follow violet glow), breathing cover, a
 * single pill chip with a brand dot, the title with its italic violet
 * accent, the summary, and a mono footer with an arrow that slides on
 * hover. The whole tile is the link.
 *
 * `featured` lays cover and copy side by side on large screens for the
 * newest post; the default stacks them.
 */

const MONO = {
  fontFamily: "var(--font-mono), 'JetBrains Mono', monospace",
} as const;

export default function PostCard({
  post,
  featured = false,
  delay = 0,
  headingLevel = "h2",
  preload = false,
}: {
  post: PostMeta;
  featured?: boolean;
  delay?: number;
  headingLevel?: "h2" | "h3";
  preload?: boolean;
}) {
  const Heading = headingLevel;
  return (
    <AnimateIn
      as="article"
      delay={delay}
      y={24}
      duration={0.7}
      className="h-full"
    >
      <Link
        href={`/blog/${post.slug}`}
        className="group block h-full rounded-[28px] focus-ring"
      >
        <MagicCard
          glowColor="rgba(75, 40, 255, 0.16)"
          radius={460}
          className="h-full rounded-[28px] border border-border/60 bg-surface-alt p-3 transition-colors duration-300 hover:border-transparent sm:p-4"
        >
          {/* MagicCard wraps children in its own plain div, so the layout
              lives on this inner element. */}
          <div
            className={
              featured
                ? "flex flex-col lg:grid lg:min-h-[460px] lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-4"
                : "flex flex-col"
            }
          >
            <PostCover
              post={post}
              preload={preload}
              aspect={
                featured
                  ? "aspect-[16/10] lg:aspect-auto lg:h-full"
                  : "aspect-[16/10]"
              }
              sizes={
                featured
                  ? "(min-width: 1024px) 700px, 100vw"
                  : "(min-width: 768px) 560px, 100vw"
              }
            />

            <div
              className={`flex flex-1 flex-col gap-5 px-2 pb-2 pt-6 sm:px-4 sm:pb-4 ${featured ? "lg:py-6 lg:pl-6 lg:pr-5" : ""}`}
            >
              <div className="flex flex-wrap items-center gap-3">
                {post.tags.slice(0, 2).map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-2 rounded-full border border-border/60 px-3 py-1 text-xs font-medium uppercase tracking-[0.06em] text-foreground/80 transition-colors duration-300 group-hover:border-foreground/35 group-hover:text-foreground"
                  >
                    <span
                      aria-hidden
                      className="h-1.5 w-1.5 rounded-full bg-primary transition-transform duration-300 group-hover:scale-150"
                    />
                    {tag}
                  </span>
                ))}
                <time
                  dateTime={post.date}
                  className="text-[12px] uppercase tracking-[0.14em] text-tertiary"
                  style={MONO}
                >
                  {formatPostDate(post.date)}
                </time>
              </div>

              <Heading
                className={`font-medium leading-[1.08] tracking-[-0.035em] text-foreground ${
                  featured
                    ? "text-[clamp(30px,3.4vw,46px)]"
                    : "text-[clamp(24px,2.4vw,32px)]"
                }`}
              >
                <AccentTitle
                  title={post.title}
                  accent={post.accent}
                  accentClassName="text-[#6b5ce7]"
                />
              </Heading>

              <p className="max-w-[48ch] text-[16px] leading-relaxed text-foreground/75 transition-colors duration-300 group-hover:text-foreground/90 sm:text-[17px]">
                {post.description}
              </p>

              <div className="mt-auto flex items-center justify-between gap-4 border-t border-border/60 pt-5">
                <span
                  className="text-[11px] uppercase tracking-[0.14em] text-muted"
                  style={MONO}
                >
                  {post.readingMinutes} min read
                </span>
                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-primary">
                  Read the post
                  <ArrowUpRight
                    aria-hidden
                    className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  />
                </span>
              </div>
            </div>
          </div>
        </MagicCard>
      </Link>
    </AnimateIn>
  );
}
