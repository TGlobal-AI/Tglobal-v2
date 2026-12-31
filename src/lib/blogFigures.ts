/* ─── Blog figures: the data a ```viz block can describe ─────────────
 *
 * Authors (and the weekly Claude run) add motion diagrams to a post
 * WITHOUT writing code: a fenced block with the language `viz` holding
 * YAML. src/lib/blog.ts parses and validates it at build time; the
 * post page renders the matching component from
 * src/components/blog/figures/. Unknown types or missing fields fail
 * the build, the same safety net as the frontmatter.
 *
 *   ```viz
 *   type: timeline
 *   title: Two weeks, day by day
 *   groups:
 *     - label: Week one
 *       items:
 *         - { label: MON, text: Spec locks }
 *   ```
 *
 * No Node APIs here: this module is imported by client components. */

export interface TimelineItem {
  readonly label: string;
  readonly text: string;
}
export interface TimelineFigure {
  readonly type: "timeline";
  readonly title?: string;
  readonly caption?: string;
  readonly groups: readonly { readonly label: string; readonly items: readonly TimelineItem[] }[];
}

export interface StepsFigure {
  readonly type: "steps";
  readonly title?: string;
  readonly caption?: string;
  readonly steps: readonly { readonly title: string; readonly text?: string }[];
}

export interface StatsFigure {
  readonly type: "stats";
  readonly title?: string;
  readonly caption?: string;
  readonly stats: readonly { readonly value: string; readonly label: string }[];
}

/** A section poster: AI art with the section's key points set on it. */
export interface VisualFigure {
  readonly type: "visual";
  readonly title: string;
  readonly caption?: string;
  readonly eyebrow?: string;
  /** Self-hosted image under /public, e.g. /blog/<slug>/week-one.webp. */
  readonly image: string;
  readonly alt: string;
  readonly points: readonly string[];
}

/** Two columns side by side, e.g. what AI does vs what people do. */
export interface CompareFigure {
  readonly type: "compare";
  readonly title?: string;
  readonly caption?: string;
  readonly columns: readonly { readonly label: string; readonly items: readonly string[] }[];
}

export type BlogFigure = TimelineFigure | StepsFigure | StatsFigure | VisualFigure | CompareFigure;

export const FIGURE_TYPES = ["timeline", "steps", "stats", "visual", "compare"] as const;

type Raw = Record<string, unknown>;

function str(v: unknown, where: string): string {
  if (typeof v === "string" && v.trim()) return v.trim();
  if (typeof v === "number") return String(v);
  throw new Error(`${where} must be a non-empty string`);
}
function optStr(v: unknown, where: string): string | undefined {
  return v === undefined || v === null ? undefined : str(v, where);
}
/* Unknown keys are almost always a YAML slip, e.g. an unquoted comma in
   `{ label: Wed, text: Docs, runbook }` silently splits the text into
   extra keys. Rejecting them turns that into a build error. */
function only(r: Raw, keys: readonly string[], where: string): Raw {
  const extra = Object.keys(r).filter((k) => !keys.includes(k));
  if (extra.length) {
    throw new Error(`${where} has unexpected key(s) ${extra.map((k) => `"${k}"`).join(", ")}; quote text that contains commas or colons`);
  }
  return r;
}

function list(v: unknown, where: string, min: number, max: number): Raw[] {
  if (!Array.isArray(v) || v.length < min || v.length > max) {
    throw new Error(`${where} must be a list of ${min}–${max} items`);
  }
  return v.map((x, i) => {
    if (!x || typeof x !== "object") throw new Error(`${where}[${i}] must be an object`);
    return x as Raw;
  });
}

/** Validates parsed YAML into a figure. Throws a readable message. */
export function toFigure(raw: unknown): BlogFigure {
  if (!raw || typeof raw !== "object") throw new Error("viz block is empty");
  const r = raw as Raw;
  only(
    r,
    ["type", "title", "caption", "groups", "steps", "stats", "eyebrow", "image", "alt", "points", "columns"],
    "viz block",
  );
  const title = optStr(r.title, "title");
  const caption = optStr(r.caption, "caption");

  switch (r.type) {
    case "timeline":
      return {
        type: "timeline",
        title,
        caption,
        groups: list(r.groups, "groups", 1, 4).map((g, gi) => ({
          label: str(only(g, ["label", "items"], `groups[${gi}]`).label, `groups[${gi}].label`),
          items: list(g.items, `groups[${gi}].items`, 1, 7).map((it, ii) => ({
            ...only(it, ["label", "text"], `groups[${gi}].items[${ii}]`),
            label: str(it.label, `groups[${gi}].items[${ii}].label`),
            text: str(it.text, `groups[${gi}].items[${ii}].text`),
          })),
        })),
      };
    case "steps":
      return {
        type: "steps",
        title,
        caption,
        steps: list(r.steps, "steps", 2, 8).map((s, i) => ({
          ...only(s, ["title", "text"], `steps[${i}]`),
          title: str(s.title, `steps[${i}].title`),
          text: optStr(s.text, `steps[${i}].text`),
        })),
      };
    case "stats":
      return {
        type: "stats",
        title,
        caption,
        stats: list(r.stats, "stats", 2, 4).map((s, i) => ({
          ...only(s, ["value", "label"], `stats[${i}]`),
          value: str(s.value, `stats[${i}].value`),
          label: str(s.label, `stats[${i}].label`),
        })),
      };
    case "visual": {
      if (!Array.isArray(r.points) || r.points.length < 1 || r.points.length > 5) {
        throw new Error("points must be a list of 1–5 short lines");
      }
      return {
        type: "visual",
        title: str(r.title, "title"),
        caption,
        eyebrow: optStr(r.eyebrow, "eyebrow"),
        image: str(r.image, "image"),
        alt: str(r.alt, "alt"),
        points: r.points.map((p, i) => str(p, `points[${i}]`)),
      };
    }
    case "compare":
      return {
        type: "compare",
        title,
        caption,
        columns: list(r.columns, "columns", 2, 2).map((c, ci) => {
          only(c, ["label", "items"], `columns[${ci}]`);
          if (!Array.isArray(c.items) || c.items.length < 1 || c.items.length > 6) {
            throw new Error(`columns[${ci}].items must be a list of 1–6 lines`);
          }
          return {
            label: str(c.label, `columns[${ci}].label`),
            items: c.items.map((it, ii) => str(it, `columns[${ci}].items[${ii}]`)),
          };
        }),
      };
    default:
      throw new Error(`type must be one of: ${FIGURE_TYPES.join(", ")}`);
  }
}
