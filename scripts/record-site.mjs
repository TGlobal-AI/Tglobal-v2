#!/usr/bin/env node
/* Motion previews for /work: records a smooth scroll-through of a live
 * site and saves a small, silent, looping MP4 plus a poster frame.
 *
 *   node scripts/record-site.mjs <slug> <url> [--seconds 14] [--wait 3]
 *
 * Output: public/work/<slug>/preview.mp4 (H.264, 1280×800, no audio)
 *         public/work/<slug>/poster.webp (first frame after load)
 *
 * Needs Playwright's Chromium (npx playwright install chromium) and
 * ffmpeg on PATH. Only record public pages; never a logged-in dashboard
 * or anything showing customer data. */

import { mkdirSync, mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { chromium } from "playwright";
import sharp from "sharp";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const [slug, url, ...rest] = process.argv.slice(2);
const opt = (flag, fallback) => {
  const i = rest.indexOf(flag);
  return i >= 0 ? Number(rest[i + 1]) : fallback;
};
const SECONDS = opt("--seconds", 14);
const WAIT = opt("--wait", 3);

if (!slug || !url || !/^[a-z0-9-]+$/.test(slug) || !/^https:\/\//.test(url)) {
  console.error("usage: node scripts/record-site.mjs <slug> <https-url> [--seconds 14] [--wait 3]");
  process.exit(1);
}

const W = 1280;
const H = 800;
const work = mkdtempSync(join(tmpdir(), "tglobal-rec-"));
const outDir = join(ROOT, "public", "work", slug);
mkdirSync(outDir, { recursive: true });

/* Uses installed Chrome (a fresh temporary profile, not your own) when
   Playwright's bundled browser isn't downloaded. */
const browser = await chromium.launch().catch(() => chromium.launch({ channel: "chrome" }));
const context = await browser.newContext({
  viewport: { width: W, height: H },
  deviceScaleFactor: 1,
  recordVideo: { dir: work, size: { width: W, height: H } },
  reducedMotion: "no-preference",
});
const page = await context.newPage();
const t0 = Date.now();
await page.goto(url, { waitUntil: "networkidle", timeout: 60_000 }).catch(() => page.waitForLoadState("load"));
await page.waitForTimeout(WAIT * 1000);
const loadedAt = (Date.now() - t0) / 1000;

await page.screenshot({ path: join(work, "poster.png") });

/* Decline any analytics/cookie banner (privacy-first), then scroll
   with real wheel events so smooth-scroll libraries (Lenis etc.) move
   too. Eases in and out; ends with a quick glide back to the top so
   the loop restarts cleanly. */
for (const name of [/no thanks/i, /decline/i, /reject/i, /only necessary/i]) {
  const btn = page.getByRole("button", { name }).first();
  if (await btn.isVisible().catch(() => false)) {
    await btn.click().catch(() => {});
    break;
  }
}
await page.mouse.move(W / 2, H / 2);
const steps = Math.round(SECONDS * 0.82 * 30);
for (let i = 0; i < steps; i++) {
  const t = i / steps;
  const speed = Math.sin(Math.PI * t); // 0 → 1 → 0
  await page.mouse.wheel(0, 4 + 26 * speed);
  await page.waitForTimeout(33);
}
await page.waitForTimeout(500);
for (let i = 0; i < 40; i++) {
  await page.mouse.wheel(0, -400);
  await page.waitForTimeout(20);
}
await page.waitForTimeout(900);

await context.close();
await browser.close();

const raw = readdirSync(work).find((f) => f.endsWith(".webm"));
if (!raw) throw new Error("no video was recorded");

/* Trim the loading frames, speed the clip up to ~15 s, and encode a
   small web-friendly MP4 (target: a few MB). */
const rawSeconds = Number(
  execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", join(work, raw)])
    .toString()
    .trim(),
);
const speed = Math.max(1, (rawSeconds - loadedAt) / 15);
execFileSync(
  "ffmpeg",
  [
    "-y", "-loglevel", "error",
    "-ss", String(loadedAt.toFixed(2)),
    "-i", join(work, raw),
    "-an",
    "-vf", `setpts=PTS/${speed.toFixed(3)},scale=1120:-2,fps=30`,
    "-c:v", "libx264", "-preset", "slow", "-crf", "30", "-pix_fmt", "yuv420p",
    "-movflags", "+faststart",
    join(outDir, "preview.mp4"),
  ],
  { stdio: "inherit" },
);
await sharp(join(work, "poster.png")).webp({ quality: 78 }).toFile(join(outDir, "poster.webp"));
rmSync(work, { recursive: true, force: true });
console.log(`Saved public/work/${slug}/preview.mp4 and poster.webp`);
