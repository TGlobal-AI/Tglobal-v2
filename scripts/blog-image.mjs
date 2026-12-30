#!/usr/bin/env node
/* Blog photos: find a public-domain photo, look at it, ship it.
 *
 *   node scripts/blog-image.mjs search "desk planning" ["second query" ...]
 *     Searches Openverse (https://openverse.org) for CC0 / public-domain
 *     photos from StockSnap and Rawpixel, then writes a numbered contact
 *     sheet (sheet.jpg) to the OS temp folder. Open it and pick a number.
 *
 *   node scripts/blog-image.mjs use <number> <post-slug> [--name cover]
 *     Downloads that photo, checks it is a real image of usable size,
 *     resizes to 1600px wide, saves public/blog/<slug>/<name>.webp
 *     (metadata stripped) and prints the frontmatter / Markdown to paste,
 *     including the credit line.
 *
 * Only CC0 and public-domain-mark images are offered: free for
 * commercial use with no attribution required. We credit anyway.
 * DESIGN.md §IX amendment (2026-12-30) covers stock photos on /blog. */

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const WORK = join(tmpdir(), "tglobal-blog-images");
const UA = { "User-Agent": "Mozilla/5.0 (tglobal.in blog image tool)" };
const SOURCES = "stocksnap,rawpixel";
const MAX_WIDTH = 1600;
const MIN_WIDTH = 900;

async function fetchBuffer(url) {
  const res = await fetch(url, { headers: UA, redirect: "follow", signal: AbortSignal.timeout(30_000) });
  if (!res.ok) throw new Error(`${res.status} for ${url}`);
  return Buffer.from(await res.arrayBuffer());
}

async function search(queries) {
  if (queries.length === 0) throw new Error('usage: search "query" ["another query" ...]');
  mkdirSync(WORK, { recursive: true });
  const seen = new Set();
  const found = [];
  for (const q of queries) {
    const url =
      "https://api.openverse.org/v1/images/?" +
      new URLSearchParams({ q, license: "cc0,pdm", source: SOURCES, page_size: "12", mature: "false" });
    const res = await fetch(url, { headers: UA, signal: AbortSignal.timeout(30_000) });
    if (!res.ok) throw new Error(`Openverse search failed: ${res.status}`);
    const data = await res.json();
    for (const r of data.results ?? []) {
      if (seen.has(r.id) || !r.url) continue;
      seen.add(r.id);
      found.push({
        n: found.length + 1,
        id: r.id,
        title: r.title ?? "",
        creator: r.creator ?? "Unknown",
        source: r.source,
        license: `${r.license}${r.license_version ? " " + r.license_version : ""}`,
        landing: r.foreign_landing_url,
        url: r.url,
        width: r.width,
        height: r.height,
        query: q,
      });
    }
  }
  if (found.length === 0) {
    console.log("No results. Try broader or different words.");
    return;
  }

  /* Contact sheet: 4 columns of 320×200 tiles, number in the corner. */
  const TW = 320, TH = 200, LABEL = 22, COLS = 4;
  const tiles = [];
  await Promise.all(
    found.map(async (c, i) => {
      try {
        const img = await sharp(await fetchBuffer(c.url)).resize(TW, TH, { fit: "cover" }).jpeg().toBuffer();
        tiles[i] = img;
      } catch {
        tiles[i] = await sharp({ create: { width: TW, height: TH, channels: 3, background: "#cccccc" } }).jpeg().toBuffer();
        c.broken = true;
      }
    }),
  );
  const rows = Math.ceil(found.length / COLS);
  const composites = [];
  found.forEach((c, i) => {
    const left = (i % COLS) * TW;
    const top = Math.floor(i / COLS) * (TH + LABEL);
    composites.push({ input: tiles[i], left, top });
    const svg = `<svg width="${TW}" height="${LABEL}"><rect width="100%" height="100%" fill="#fff"/><text x="6" y="16" font-family="monospace" font-size="14" fill="#111">#${c.n} ${c.source}${c.broken ? " (failed)" : ""}</text></svg>`;
    composites.push({ input: Buffer.from(svg), left, top: top + TH });
  });
  const sheet = join(WORK, "sheet.jpg");
  await sharp({ create: { width: COLS * TW, height: rows * (TH + LABEL), channels: 3, background: "#ffffff" } })
    .composite(composites)
    .jpeg({ quality: 82 })
    .toFile(sheet);
  writeFileSync(join(WORK, "candidates.json"), JSON.stringify(found, null, 2));

  for (const c of found) {
    console.log(`#${c.n}  ${c.width}×${c.height}  ${c.source}  ${c.license}  "${c.title}" by ${c.creator}`);
  }
  console.log(`\nContact sheet: ${sheet}`);
  console.log('Next: node scripts/blog-image.mjs use <number> <post-slug> [--name cover]');
}

async function saveImage(args) {
  const [num, slug, ...rest] = args;
  const nameIdx = rest.indexOf("--name");
  const name = nameIdx >= 0 ? rest[nameIdx + 1] : "cover";
  if (!num || !slug) throw new Error("usage: use <number> <post-slug> [--name cover]");
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error("slug must be kebab-case, matching the post file name");
  if (!/^[a-z0-9-]+$/.test(name)) throw new Error("--name must be lowercase letters, digits and dashes");

  const candidates = JSON.parse(readFileSync(join(WORK, "candidates.json"), "utf8"));
  const c = candidates.find((x) => x.n === Number(num));
  if (!c) throw new Error(`No candidate #${num}. Run search first.`);

  const input = sharp(await fetchBuffer(c.url), { failOn: "error" });
  const meta = await input.metadata();
  if (!["jpeg", "png", "webp"].includes(meta.format ?? "")) throw new Error(`Not a photo (format: ${meta.format})`);
  if ((meta.width ?? 0) < MIN_WIDTH) throw new Error(`Too small (${meta.width}px wide, need ${MIN_WIDTH}+). Pick another.`);

  const dir = join(ROOT, "public", "blog", slug);
  mkdirSync(dir, { recursive: true });
  const out = join(dir, `${name}.webp`);
  const info = await input
    .rotate()
    .resize({ width: MAX_WIDTH, withoutEnlargement: true })
    .webp({ quality: 78 })
    .toFile(out);

  const src = `/blog/${slug}/${name}.webp`;
  const sourceName = c.source === "stocksnap" ? "StockSnap" : c.source === "rawpixel" ? "Rawpixel" : c.source;
  const credit = `Photo: ${c.creator} / ${sourceName} (${c.license.toUpperCase().startsWith("PDM") ? "public domain" : "CC0"})`;
  console.log(`Saved ${src}  ${info.width}×${info.height}  ${(info.size / 1024).toFixed(0)} KB\n`);
  console.log("As the cover, add to the frontmatter:\n");
  console.log(`cover:\n  src: ${src}\n  alt: "DESCRIBE WHAT THE PHOTO SHOWS"\n  width: ${info.width}\n  height: ${info.height}\n  credit: "${credit}"\n  creditUrl: ${c.landing}\n`);
  console.log("Or inline in the post body:\n");
  console.log(`![DESCRIBE WHAT THE PHOTO SHOWS](${src} "${credit}")`);
}

const [cmd, ...args] = process.argv.slice(2);
try {
  if (cmd === "search") await search(args);
  else if (cmd === "use") await saveImage(args);
  else {
    console.log('Usage:\n  node scripts/blog-image.mjs search "query" ["query" ...]\n  node scripts/blog-image.mjs use <number> <post-slug> [--name cover]');
    process.exitCode = cmd ? 1 : 0;
  }
} catch (e) {
  console.error(`blog-image: ${e.message}`);
  process.exitCode = 1;
}
