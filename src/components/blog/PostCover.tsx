"use client";

import Image from "next/image";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

import type { PostMeta } from "@/lib/blog";
import { useMounted } from "@/lib/useMounted";

/* Post cover: the post's photo when it has one, otherwise generated art
 * in the same language as the /work project-card covers (brand colour →
 * ink gradient, soft bloom, raking top light, film grain, hairline
 * inner frame).
 *
 * Both kinds "breathe" past the reader like the /work covers: the inner
 * layer scales 1.08 → 1.0 as the cover crosses the first half of the
 * viewport, then holds. Mounted gate keeps SSR and first paint at the
 * final scale. Purely decorative: the title is always real text nearby. */

/* Brand-family accents for generated covers, picked per slug so a post
   always gets the same one. */
const ACCENTS = ["#4B28FF", "#6B5CE7", "#8B5CF6", "#BD70F6"] as const;

const GRAIN =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 240 240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")";

const SERIF = { fontFamily: "var(--font-instrument-serif), Georgia, serif" } as const;
const MONO = { fontFamily: "var(--font-mono), 'JetBrains Mono', monospace" } as const;

type CoverPost = Pick<PostMeta, "slug" | "tags" | "cover" | "accent">;

function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function GeneratedCover({ post }: { post: CoverPost }) {
  const accent = ACCENTS[hash(post.slug) % ACCENTS.length];
  const phrase = post.accent ?? post.tags[0] ?? "Notes";
  return (
    <div
      className="absolute inset-0"
      style={{ background: `linear-gradient(135deg, ${accent} 0%, #0E0A1E 58%, #03020B 100%)` }}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full"
        style={{ background: accent, filter: "blur(110px)", opacity: 0.55 }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-2/3"
        style={{
          background:
            "radial-gradient(ellipse 90% 60% at 50% 0%, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0.04) 35%, transparent 70%)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ backgroundImage: GRAIN, backgroundSize: "240px 240px", opacity: 0.18, mixBlendMode: "overlay" }}
      />
      <p
        aria-hidden
        className="absolute left-5 top-5 text-[11px] uppercase tracking-[0.16em] text-white/65"
        style={MONO}
      >
        TGlobal · Blog
      </p>
      <div aria-hidden className="absolute inset-0 flex flex-col justify-end p-5 sm:p-7">
        <p className="mb-2 text-[11px] uppercase tracking-[0.16em] text-white/65" style={MONO}>
          {post.tags.join(" · ") || "Notes"}
        </p>
        <p
          className="italic leading-[0.95] tracking-[-0.02em] text-white"
          style={{ ...SERIF, fontSize: "clamp(34px, 5vw, 72px)", opacity: 0.95 }}
        >
          {phrase}
        </p>
      </div>
    </div>
  );
}

export default function PostCover({
  post,
  preload = false,
  sizes = "(min-width: 1024px) 800px, 100vw",
  className = "",
  aspect = "aspect-[16/10]",
  radius = "rounded-[20px]",
}: {
  post: CoverPost;
  preload?: boolean;
  sizes?: string;
  className?: string;
  /** Tailwind aspect class, e.g. "aspect-[21/9]" for a wide cover. */
  aspect?: string;
  /** Tailwind radius class for the frame. */
  radius?: string;
}) {
  const mounted = useMounted();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [1.08, 1, 1]);

  return (
    <div ref={ref} className={`relative isolate overflow-hidden bg-foreground ${aspect} ${radius} ${className}`}>
      <motion.div
        className="absolute inset-0"
        style={{ scale: mounted ? scale : 1, transformOrigin: "center", willChange: "transform" }}
      >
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
          <GeneratedCover post={post} />
        )}
      </motion.div>
      {/* Hairline inner frame, same as the /work covers. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-2 rounded-[14px] sm:inset-3"
        style={{ boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.14)" }}
      />
    </div>
  );
}
