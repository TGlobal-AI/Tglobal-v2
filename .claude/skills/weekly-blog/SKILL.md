---
name: weekly-blog
description: Write and publish the weekly TGlobal blog post to tglobal.in/blog. Use when asked to write a blog post, publish this week's post, or when the weekly scheduled run fires. Covers topic choice, writing to the brand voice, fact checks, build verification, pushing to main (which deploys the live site) and confirming the post is live.
---

# Weekly blog post

Publishing means pushing a commit to `main`. Cloudflare deploys `main` to
https://tglobal.in within minutes. There is no review step after the push,
so every check below happens BEFORE it. If any check fails and you cannot
fix it, stop without pushing and report why.

Read first, every run: `content/blog/README.md` (format, voice, fact rules)
and `content/blog/topics.md` (pillars, backlog, published log).

## 1. Start from a clean copy of main

Work in a checkout that has no one else's changes. In the scheduled run
this is the dedicated publishing worktree named in the task prompt.

```bash
git fetch origin
git status --porcelain          # must be empty; if not, stop and report
git checkout --detach origin/main
npm ci --no-audit --no-fund     # matches main's lockfile exactly
```

If `content/blog/posts/` does not exist on `origin/main`, the blog has not
been merged yet: stop and report "blog not on main yet". Do not create it.

If a post dated within the last 6 days already exists, this week is done:
stop and report which post it was. Never publish two posts in one week.

## 2. Pick the topic

Take the first unchecked item in the `topics.md` backlog. Skip it (and say
so) only if it duplicates a published post or its pillar was used by the
most recent post. If the backlog is empty, write a new topic that fits a
pillar, add it, then take it.

## 3. Write it

- File: `content/blog/posts/<slug>.md`, slug = 3–7 words, kebab-case, keyword first.
- `date:` today in India time (`TZ=Asia/Kolkata date +%F`). No `draft`.
- 900–1,500 words. First paragraph answers the title completely in 2–4 sentences.
- `##` sections of roughly 120–180 words each; at least three of them.
- Concrete over abstract: named days, numbers, steps, examples, a checklist or template where useful.
- Close with a short "Next step" section that points to booking a call, using
  wording already on the site (a fixed-cost sprint plan back within 48 hours).
- `accent`: one short phrase from the title (often the last 1–3 words).
- `description`: 140–160 characters, plain, no clickbait.

### Visuals (see "Photos" and "Motion figures" in content/blog/README.md)

- **Cover image (AI, default):** `node scripts/blog-image.mjs ai <slug> "<subject>"`
  with one clear object or metaphor for the post (the script adds the house
  style; see "AI images" in content/blog/README.md). Open the saved file with
  the Read tool and look at it. Reject it and run again if letters or text
  appear, shapes are warped, or it doesn't fit the post. Paste the printed
  `cover:` block and write a real `alt` describing what the image shows.
  If generation fails twice, fall back to a photo:
  `node scripts/blog-image.mjs search "<2–3 word query>" "<alternative>"`,
  open the contact sheet, pick one that fits (objects, spaces or materials;
  no posed people, no logos, no screens with readable data), then
  `node scripts/blog-image.mjs use <n> <slug>`. If nothing fits, omit
  `cover`: the site draws generated cover art. Never use an image from
  anywhere except this script.
- **Optional inline image:** at most one, same process with `--name <word>`.
- **Figures (make it visual):** the post must not read as a wall of text.
  Give most `##` sections a ```viz figure: one `stats` or `timeline`, two to
  five `visual` section posters (each with its own AI image made with
  `node scripts/blog-image.mjs ai <slug> "<subject>" --name <section>`, then
  opened and checked), and a `compare` or `steps` figure where it fits.
  Points stay under ten words and only repeat what the text says. Every value
  follows the fact rules below. Quote any text containing a comma or colon.
  If image generation is out of free GPU time, retry later in the run; if it
  still fails, use `stats`/`steps`/`compare` figures instead of `visual`.

## 4. Check it before anything else

Go through the post line by line:

- [ ] Every claim about TGlobal appears in `processContent.ts`, `faq-data.ts`, `contactContent.ts` or `layout.tsx`. Remove anything you can't point to.
- [ ] No client names, client numbers or case-study details.
- [ ] Every outside fact has a link to a primary source you actually fetched, and the source says it. If you can't verify it, cut it.
- [ ] Nothing from the banned list in `content/blog/README.md`. No hype words, no filler intro.
- [ ] No more than one serif accent, and it appears exactly in the title.
- [ ] Not a near-duplicate of an existing post (compare titles and first paragraphs).

Then update `topics.md`: tick the backlog item and add a row to the
Published table (date, linked title, pillar).

## 5. Verify the build

```bash
npm run typecheck
npm run build
```

Both must pass. (`npm run lint` is not part of this gate: a post only
touches Markdown, which eslint doesn't read, and `main` can carry lint
findings in unrelated components. The build is what validates posts.)

In the build output, confirm `/blog/<slug>` is listed as prerendered (●).
Never add code under `src/` in a weekly run: Cloudflare Pages builds with
next-on-pages, which fails on any non-static Node.js route, and a
Markdown-only change can't introduce one.

Then run
`npm run start` in the background, request `http://localhost:3000/blog/<slug>`,
`/blog`, `/blog/rss.xml` and `/sitemap.xml`, and confirm each returns 200 and
contains the new post. Stop the server you started.

## 6. Publish

```bash
git add content/blog public/blog
git commit -m "blog: <post title>" -m "Co-Authored-By: Claude <noreply@anthropic.com>"
git push origin HEAD:main
```

If the push is rejected because `main` moved: `git fetch origin`,
`git rebase origin/main`, re-run step 5, push once more. If it fails again,
stop and report. Never force-push. Never push to any other branch.

## 7. Confirm it is live

Poll `https://tglobal.in/blog/<slug>` (with `curl -s -o /dev/null -w "%{http_code}"`)
every 60 seconds for up to 15 minutes. Then also check
`gh api repos/TGlobal-AI/Tglobal-v2/commits/<sha>/check-runs` for the
`Cloudflare Pages: tglobal-v2` result.

## 8. Report

One short summary: title, URL, word count, pillar, commit SHA, live status
(200 or not yet), and anything you skipped or cut and why.
