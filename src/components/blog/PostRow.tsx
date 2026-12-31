import Link from "next/link";

import AccentTitle from "@/components/blog/AccentTitle";
import PostCover from "@/components/blog/PostCover";
import { AnimateIn } from "@/components/primitives";
import { formatPostDate, type PostMeta } from "@/lib/blog";

/* One post in the /blog list: editorial row with the words on the left
 * (date, title, summary) and a wide rounded cover on the right. On
 * phones the cover stacks above the words. The whole row is one link;
 * hovering lifts the cover and tints the title violet. */

const MONO = { fontFamily: "var(--font-mono), 'JetBrains Mono', monospace" } as const;

export default function PostRow({
  post,
  preload = false,
  headingLevel = "h2",
}: {
  post: PostMeta;
  preload?: boolean;
  headingLevel?: "h2" | "h3";
}) {
  const Heading = headingLevel;
  return (
    <AnimateIn as="article" y={24}>
      <Link
        href={`/blog/${post.slug}`}
        className="group grid grid-cols-1 items-center gap-6 rounded-[24px] focus-ring md:grid-cols-2 md:gap-10 lg:gap-14"
      >
        <div className="order-2 md:order-1">
          <p className="text-[12px] tracking-[0.04em] text-tertiary" style={MONO}>
            <time dateTime={post.date}>{formatPostDate(post.date)}</time>
            <span aria-hidden className="mx-2 text-border">/</span>
            {post.readingMinutes} min read
          </p>
          <Heading className="mt-3 text-balance text-[clamp(24px,2.6vw,34px)] font-semibold leading-[1.12] tracking-[-0.03em] text-foreground transition-colors duration-300 group-hover:text-primary">
            <AccentTitle title={post.title} accent={post.accent} accentClassName="text-[#6b5ce7]" />
          </Heading>
          <p className="mt-4 max-w-[46ch] text-[17px] leading-[1.6] text-foreground-mid sm:text-lg">
            {post.description}
          </p>
          <span className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-primary">
            Read the post
            <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">
              →
            </span>
          </span>
        </div>

        <div className="order-1 md:order-2">
          <div className="transition-[transform,box-shadow] duration-500 ease-out group-hover:-translate-y-1 group-hover:shadow-[0_28px_60px_-28px_rgba(75,40,255,0.45)] rounded-[20px]">
            <PostCover
              post={post}
              preload={preload}
              aspect="aspect-[16/9]"
              sizes="(min-width: 1024px) 520px, (min-width: 768px) 50vw, 100vw"
            />
          </div>
        </div>
      </Link>
    </AnimateIn>
  );
}
