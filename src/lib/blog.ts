import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import matter from "gray-matter";
import { Marked, type Tokens } from "marked";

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
}

export interface TocEntry {
  readonly id: string;
  readonly text: string;
}

export interface Post extends PostMeta {
  readonly html: string;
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

/* One Marked instance per render so the TOC collector and the
   duplicate-id counter never leak between posts. */
function renderMarkdown(markdown: string): { html: string; toc: TocEntry[] } {
  const toc: TocEntry[] = [];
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
        const alt = token.text.replace(/"/g, "&quot;");
        return `<img src="${token.href}" alt="${alt}" loading="lazy" decoding="async" />`;
      },
    },
  });

  const html = marked.parse(markdown, { async: false });
  return { html, toc };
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

  const words = plainText(content).split(/\s+/).filter(Boolean).length;
  const { html, toc } = renderMarkdown(content);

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
    html,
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
