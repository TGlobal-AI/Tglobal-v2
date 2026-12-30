import Image from "next/image";

import type { PostMeta } from "@/lib/blog";

/* Post cover: the post's photo when it has one, otherwise generated art.
 *
 * The generated cover is a "ledger of days": a 12 × 5 grid of cells on
 * warm paper (DESIGN.md §3.3 layered-paper texture) where a run of cells
 * is inked in the brand violet, like days done on a sprint board. The
 * run's length, start and the wash position come from a hash of the
 * slug, so every post gets a distinct cover that never changes between
 * builds, with zero work per post. Purely decorative (aria-hidden): the
 * title is always real text beside it. */

const COLS = 12;
const ROWS = 5;

function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function GeneratedCover({ slug, label }: { slug: string; label: string }) {
  const h = hash(slug);
  const total = COLS * ROWS;
  const start = h % 9;
  const run = 14 + ((h >>> 4) % 22);
  const washX = 20 + ((h >>> 9) % 60);
  const washY = 15 + ((h >>> 14) % 50);
  const cell = 30;
  const gap = 8;
  const w = COLS * cell + (COLS - 1) * gap;
  const hgt = ROWS * cell + (ROWS - 1) * gap;
  const ox = (600 - w) / 2;
  const oy = 70;

  return (
    <svg viewBox="0 0 600 375" preserveAspectRatio="xMidYMid slice" className="h-full w-full" aria-hidden focusable="false">
      <defs>
        <radialGradient id={`wash-${slug}`} cx={`${washX}%`} cy={`${washY}%`} r="70%">
          <stop offset="0%" stopColor="#e7dffd" stopOpacity="0.95" />
          <stop offset="60%" stopColor="#f4eef9" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#fbf8f1" stopOpacity="0" />
        </radialGradient>
        <pattern id={`dots-${slug}`} width="12" height="12" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="0.9" fill="#0e0a1e" fillOpacity="0.07" />
        </pattern>
      </defs>
      <rect width="600" height="375" fill="#fbf8f1" />
      <rect width="600" height="375" fill={`url(#wash-${slug})`} />
      <rect width="600" height="375" fill={`url(#dots-${slug})`} />
      {Array.from({ length: total }, (_, i) => {
        const col = i % COLS;
        const row = Math.floor(i / COLS);
        const k = i - start;
        const lit = k >= 0 && k < run;
        const head = k === run - 1;
        return (
          <rect
            key={i}
            x={ox + col * (cell + gap)}
            y={oy + row * (cell + gap)}
            width={cell}
            height={cell}
            rx="7"
            fill={lit ? "#4b28ff" : "#ffffff"}
            fillOpacity={lit ? (head ? 1 : 0.18 + 0.7 * (k / run)) : 0.75}
            stroke={lit ? "none" : "#e1e2e6"}
          />
        );
      })}
      <line x1={ox} y1={oy + hgt + 34} x2={ox + w} y2={oy + hgt + 34} stroke="#0e0a1e" strokeOpacity="0.12" />
      <text
        x={ox}
        y={oy + hgt + 62}
        fontFamily="ui-monospace, Menlo, monospace"
        fontSize="13"
        letterSpacing="2.4"
        fill="#404040"
      >
        {label.toUpperCase()}
      </text>
      <text
        x={ox + w}
        y={oy + hgt + 62}
        textAnchor="end"
        fontFamily="ui-monospace, Menlo, monospace"
        fontSize="13"
        letterSpacing="2.4"
        fill="#4b28ff"
      >
        {String(run).padStart(2, "0")} / {total}
      </text>
    </svg>
  );
}

export default function PostCover({
  post,
  preload = false,
  sizes = "(min-width: 1024px) 800px, 100vw",
  className = "",
  aspect = "aspect-[16/10]",
}: {
  post: Pick<PostMeta, "slug" | "tags" | "cover">;
  preload?: boolean;
  sizes?: string;
  className?: string;
  /** Tailwind aspect class, e.g. "aspect-[21/9]" for the featured post. */
  aspect?: string;
}) {
  return (
    <div className={`relative ${aspect} overflow-hidden rounded-[20px] border border-border bg-paper ${className}`}>
      {post.cover ? (
        <Image
          src={post.cover.src}
          alt={post.cover.alt}
          width={post.cover.width}
          height={post.cover.height}
          sizes={sizes}
          preload={preload}
          loading={preload ? "eager" : "lazy"}
          fetchPriority={preload ? "high" : "auto"}
          /* Self-hosted, pre-sized WebP (scripts/blog-image.mjs). Served
             as-is: no runtime image optimisation needed on Cloudflare. */
          unoptimized
          className="h-full w-full object-cover"
        />
      ) : (
        <GeneratedCover slug={post.slug} label={post.tags[0] ?? "TGlobal"} />
      )}
    </div>
  );
}
