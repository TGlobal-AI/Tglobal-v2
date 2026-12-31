import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import matter from "gray-matter";
import { Marked, type Tokens } from "marked";

import { toFigure, type BlogFigure } from "./blogFigures";

/* ─── Blog content loader ─────────────────────────────────────────
 *
 * Posts are Markdown files in `content/blog/posts/<slug>.md` with YAML
 * frontmatter. The file name IS the slug (and the URL: /blog/<slug>).
 * Authoring rules live in `content/blog/README.md`; Claude's weekly
 * workflow lives in `.claude/skills/weekly-blog/SKILL.md`.
 *
 * Everything here runs at BUILD time only. Every blog route is
 * prerendered (generateStaticParams + dynamicParams=false, a static
 * RSS route, static OG images), so production never touches the
 * filesystem at request time. That matters on Cloudflare, where the
 * runtime has no project files to read.
 *
 * Validation is deliberately strict and THROWS: a post with a missing
 * title, a bad date or an accent that isn't in the title fails
 * `next build`. That turns "a broken post went live" into "the build
 * refused", which is the safety net the automated weekly publish
 * relies on. */

const POSTS_DIR = join(process.cwd(), "content", "blog", "posts");
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const WORDS_PER_MINUTE = 230;

export interface PostMeta {
  readonly slug: string;
  readonly title: string;
  /** Optional substring of `title` rendered as the single Instrument
   *  Serif italic accent (DESIGN.md §2.3: one accent run per headline). */
  readonly accent?: string;
  /** 140–160 chars. Meta description, RSS summary and the index lede. */
  readonly description: string;
  /** Publish date, YYYY-MM-DD. */
  readonly date: string;
  /** Last meaningful edit, YYYY-MM-DD. Defaults to `date`. */
  readonly updated: string;
  readonly author: string;
  readonly tags: readonly string[];
  readonly readingMinutes: number;
  readonly draft: boolean;
  /** Optional cover photo, self-hosted under /public (e.g.
   *  /blog/<slug>/cover.webp). Without one, the page draws generated
   *  cover art (src/components/blog/PostCover.tsx). */
  readonly cover?: PostCoverImage;
}

export interface PostCoverImage {
  readonly src: string;
  readonly alt: string;
  readonly width: number;
  readonly height: number;
  /** e.g. "Photo: Jess Watters / StockSnap (CC0)". Shown under the cover. */
  readonly credit: string;
  readonly creditUrl?: string;
}

export interface TocEntry {
  readonly id: string;
  readonly text: string;
}

/** The body, in order: HTML runs and the ```viz figures between them. */
export type PostSegment =
  | { readonly kind: "html"; readonly html: string }
  | { readonly kind: "figure"; readonly figure: BlogFigure };

export interface Post extends PostMeta {
  readonly segments: readonly PostSegment[];
  readonly toc: readonly TocEntry[];
}

function fail(file: string, message: string): never {
  throw new Error(`[blog] content/blog/posts/${file}: ${message}`);
}

/* gray-matter parses unquoted YAML dates into Date objects. Accept
   both forms and normalise to the YYYY-MM-DD string we render. */
function readDate(file: string, field: string, value: unknown): string {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString().slice(0, 10);
  }
  if (typeof value === "string" && DATE_RE.test(value)) return value;
  return fail(file, `"${field}" must be a date in YYYY-MM-DD form`);
}

function readString(file: string, data: Record<string, unknown>, field: string): string {
  const value = data[field];
  if (typeof value !== "string" || value.trim() === "") {
    return fail(file, `"${field}" is required and must be a non-empty string`);
  }
  return value.trim();
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/<[^>]+>/g, "")
    .replace(/&[a-z]+;/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/[\s-]+/g, "-");
}

function plainText(markdown: string): string {
  return markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`[^`]*`/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[#>*_~|-]/g, " ");
}

const PUBLIC_DIR = join(process.cwd(), "public");
const FIGURE_MARK = /<!--viz:(\d+)-->/;

function escAttr(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}

/* Site-relative images must exist under /public, so a typo'd path
   fails the build instead of shipping a broken image. */
function checkLocalImage(src: string): void {
  if (!src.startsWith("/")) {
    throw new Error(`image "${src}" must be self-hosted under /public (the CSP blocks other hosts)`);
  }
  if (!existsSync(join(PUBLIC_DIR, src))) {
    throw new Error(`image "${src}" not found in public${src}`);
  }
}

function imageTag(src: string, alt: string): string {
  checkLocalImage(src);
  if (!alt.trim()) throw new Error(`image "${src}" needs alt text: ![what it shows](${src})`);
  return `<img src="${escAttr(src)}" alt="${escAttr(alt)}" loading="lazy" decoding="async" />`;
}

/* One Marked instance per render so the TOC collector, figure list and
   duplicate-id counter never leak between posts. */
function renderMarkdown(markdown: string): { segments: PostSegment[]; toc: TocEntry[] } {
  const toc: TocEntry[] = [];
  const figures: BlogFigure[] = [];
  const seen = new Map<string, number>();
  const marked = new Marked({ gfm: true });

  marked.use({
    renderer: {
      heading(this: { parser: { parseInline: (t: Tokens.Heading["tokens"]) => string } }, token: Tokens.Heading) {
        const inner = this.parser.parseInline(token.tokens);
        /* The page owns the only <h1> (the post title), so a stray
           `# Heading` in a post is demoted to h2 instead of breaking
           the document outline. */
        const depth = Math.min(Math.max(token.depth, 2), 4);
        const base = slugify(token.text) || "section";
        const count = seen.get(base) ?? 0;
        seen.set(base, count + 1);
        const id = count === 0 ? base : `${base}-${count}`;
        if (depth === 2) toc.push({ id, text: token.text.replace(/[*_`]/g, "") });
        return `<h${depth} id="${id}">${inner}</h${depth}>\n`;
      },
      link(this: { parser: { parseInline: (t: Tokens.Link["tokens"]) => string } }, token: Tokens.Link) {
        const inner = this.parser.parseInline(token.tokens);
        const href = token.href.replace(/"/g, "&quot;");
        const title = token.title ? ` title="${token.title.replace(/"/g, "&quot;")}"` : "";
        const external = /^https?:\/\//.test(token.href) && !token.href.startsWith("https://tglobal.in");
        const rel = external ? ` target="_blank" rel="noopener noreferrer"` : "";
        return `<a href="${href}"${title}${rel}>${inner}</a>`;
      },
      image(token: Tokens.Image) {
        return imageTag(token.href, token.text);
      },
      /* A paragraph holding only an image becomes a <figure>; the
         image's Markdown title becomes the caption (use it for credits):
           ![Alt text](/blog/slug/photo.webp "Photo: Name / StockSnap (CC0)") */
      paragraph(this: { parser: { parseInline: (t: Tokens.Paragraph["tokens"]) => string } }, token: Tokens.Paragraph) {
        const only = token.tokens.length === 1 ? token.tokens[0] : undefined;
        if (only && only.type === "image") {
          const img = only as Tokens.Image;
          const caption = img.title ? `<figcaption>${escAttr(img.title)}</figcaption>` : "";
          return `<figure class="post-image">${imageTag(img.href, img.text)}${caption}</figure>\n`;
        }
        return `<p>${this.parser.parseInline(token.tokens)}</p>\n`;
      },
      /* ```viz blocks hold YAML describing a motion figure. They are
         validated here and replaced by a marker the page swaps for the
         component (see PostSegment). */
      code(token: Tokens.Code) {
        if (token.lang?.trim() === "viz") {
          const data = matter(`---\n${token.text}\n---\n`).data;
          try {
            const figure = toFigure(data);
            if (figure.type === "visual") checkLocalImage(figure.image);
            figures.push(figure);
          } catch (e) {
            throw new Error(`viz block ${figures.length + 1}: ${(e as Error).message}`);
          }
          return `<!--viz:${figures.length - 1}-->`;
        }
        const lang = token.lang ? ` class="language-${escAttr(token.lang)}"` : "";
        const body = token.text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
        return `<pre><code${lang}>${body}</code></pre>\n`;
      },
    },
  });

  const html = marked.parse(markdown, { async: false });

  const segments: PostSegment[] = [];
  const parts = html.split(FIGURE_MARK);
  parts.forEach((part, i) => {
    if (i % 2 === 1) {
      segments.push({ kind: "figure", figure: figures[Number(part)]! });
    } else if (part.trim()) {
      segments.push({ kind: "html", html: part });
    }
  });
  return { segments, toc };
}

function readCover(file: string, value: unknown): PostCoverImage | undefined {
  if (value === undefined || value === null) return undefined;
  if (typeof value !== "object") return fail(file, '"cover" must be an object (src, alt, width, height, credit)');
  const c = value as Record<string, unknown>;
  const src = typeof c.src === "string" ? c.src : "";
  const alt = typeof c.alt === "string" ? c.alt.trim() : "";
  const credit = typeof c.credit === "string" ? c.credit.trim() : "";
  const width = Number(c.width);
  const height = Number(c.height);
  try {
    checkLocalImage(src);
  } catch (e) {
    fail(file, `cover: ${(e as Error).message}`);
  }
  if (!alt) fail(file, "cover.alt is required (describe what the photo shows)");
  if (!credit) fail(file, "cover.credit is required, e.g. \"Photo: Name / StockSnap (CC0)\"");
  if (!(width > 0 && height > 0)) fail(file, "cover.width and cover.height must be the image's pixel size");
  const creditUrl = typeof c.creditUrl === "string" && /^https:\/\//.test(c.creditUrl) ? c.creditUrl : undefined;
  return { src, alt, width, height, credit, creditUrl };
}

function loadPost(file: string): Post {
  const slug = file.replace(/\.md$/, "");
  if (!SLUG_RE.test(slug)) {
    fail(file, "file name must be lowercase kebab-case, e.g. why-fixed-scope-sprints.md");
  }

  const raw = readFileSync(join(POSTS_DIR, file), "utf8");
  const { data, content } = matter(raw);

  const title = readString(file, data, "title");
  const description = readString(file, data, "description");
  const author = typeof data.author === "string" && data.author.trim() ? data.author.trim() : "TGlobal";
  const date = readDate(file, "date", data.date);
  const updated = data.updated === undefined ? date : readDate(file, "updated", data.updated);

  const accent = typeof data.accent === "string" && data.accent.trim() ? data.accent.trim() : undefined;
  if (accent && !title.includes(accent)) {
    fail(file, `"accent" ("${accent}") must appear exactly in the title`);
  }

  const tags = Array.isArray(data.tags) ? data.tags.map(String) : [];
  const draft = data.draft === true;

  if (content.trim().length < 200) fail(file, "post body is empty or too short");

  const cover = readCover(file, data.cover);
  /* Figure text is read too, so it counts; YAML keys don't. */
  const prose = content.replace(/```viz([\s\S]*?)```/g, (_m, body: string) =>
    body.replace(/^\s*-?\s*\{?\s*\w+:\s*/gm, " ").replace(/,\s*\w+:\s*/g, " "),
  );
  const words = plainText(prose).split(/\s+/).filter(Boolean).length;
  let rendered: ReturnType<typeof renderMarkdown>;
  try {
    rendered = renderMarkdown(content);
  } catch (e) {
    return fail(file, (e as Error).message);
  }
  const { segments, toc } = rendered;

  return {
    slug,
    title,
    accent,
    description,
    date,
    updated,
    author,
    tags,
    readingMinutes: Math.max(1, Math.round(words / WORDS_PER_MINUTE)),
    draft,
    cover,
    segments,
    toc,
  };
}

/* A post is public when it isn't a draft and its date has arrived.
   Drafts and future-dated posts still render under `next dev` so they
   can be previewed locally. Note the site is static: a future-dated
   post appears at the first deploy ON or after its date, not at
   midnight. */
function isPublic(post: PostMeta): boolean {
  if (process.env.NODE_ENV === "development") return true;
  const today = new Date().toISOString().slice(0, 10);
  return !post.draft && post.date <= today;
}

let cache: Post[] | null = null;

function loadAll(): Post[] {
  if (cache && process.env.NODE_ENV !== "development") return cache;
  let files: string[] = [];
  try {
    files = readdirSync(POSTS_DIR).filter((f) => f.endsWith(".md"));
  } catch {
    files = [];
  }
  cache = files
    .map(loadPost)
    .filter(isPublic)
    .sort((a, b) => (a.date === b.date ? a.slug.localeCompare(b.slug) : b.date.localeCompare(a.date)));
  return cache;
}

/** All public posts, newest first. */
export function getAllPosts(): readonly Post[] {
  return loadAll();
}

export function getPostBySlug(slug: string): Post | undefined {
  return loadAll().find((p) => p.slug === slug);
}

/** Up to `limit` other posts, preferring ones that share a tag. */
export function getRelatedPosts(post: Post, limit = 2): readonly Post[] {
  const others = loadAll().filter((p) => p.slug !== post.slug);
  const shared = (p: Post) => p.tags.filter((t) => post.tags.includes(t)).length;
  return [...others].sort((a, b) => shared(b) - shared(a)).slice(0, limit);
}

/** "8 December 2026" — fixed locale so SSR output is deterministic. */
export function formatPostDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export const BLOG_URL = "https://tglobal.in/blog";
