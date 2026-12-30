# TGlobal blog: how posts work

Posts live in `content/blog/posts/`, one Markdown file per post. The file
name is the URL: `posts/why-fixed-scope.md` → `https://tglobal.in/blog/why-fixed-scope`.

A post goes live when it is on `main` and Cloudflare finishes deploying
`main` (a few minutes after the push). The index, RSS feed
(`/blog/rss.xml`), sitemap and share image all update from the same file.
Nothing else needs editing.

## Frontmatter

```yaml
---
title: "What a two-week sprint at TGlobal looks like, day by day"
accent: "day by day"          # optional; must appear exactly in title
description: "140–160 characters. Used as the meta description, the RSS summary and the lede under the title."
date: 2026-12-30              # publish date, YYYY-MM-DD
updated: 2027-01-14           # optional; set when you materially edit a post
author: TGlobal               # optional; defaults to TGlobal
tags:                         # 1–3, Title Case, reuse existing tags
  - Process
draft: true                   # optional; hides the post in production
---
```

- **File name:** lowercase kebab-case, 3–7 words, the main keyword first. Never rename a published post (it breaks links).
- **accent:** the one word or phrase rendered in the serif italic (DESIGN.md §2.3). One per title, never more.
- **date in the future:** the post stays hidden until the first deploy on or after that date.
- **draft: true:** hidden in production, visible under `npm run dev`.

The build validates every post and **fails** on a missing title or description, a bad date, an accent that is not in the title, or an empty body. That failure is deliberate: a broken post cannot reach production.

## Body

Plain Markdown (GitHub-flavoured: tables, lists, code fences, links).

- Start with `##` headings. The page already renders the title as the only `<h1>`; a `#` in the body is demoted to `##`.
- Three or more `##` headings produce an "On this page" contents list.
- External links open in a new tab automatically.

## Photos

Every post should have a cover. Use a public-domain photo when a good one
exists; otherwise leave `cover` out and the site draws generated cover art
for the post automatically.

```bash
node scripts/blog-image.mjs search "planner calendar" "desk notebook"
# open the contact sheet it prints, pick a number
node scripts/blog-image.mjs use 4 <post-slug>                        # → cover.webp
node scripts/blog-image.mjs use 9 <post-slug> --name one-page-scope  # → inline photo
```

The script only offers CC0 / public-domain photos (StockSnap, Rawpixel via
Openverse), resizes them to WebP under `public/blog/<slug>/`, and prints the
exact frontmatter or Markdown to paste, credit included:

```yaml
cover:
  src: /blog/<slug>/cover.webp
  alt: "What the photo actually shows"
  width: 960
  height: 720
  credit: "Photo: Name / StockSnap (CC0)"
  creditUrl: https://stocksnap.io/photo/...
```

Inline photo (the quoted title becomes the caption, use it for the credit):

```markdown
![What the photo shows](/blog/<slug>/name.webp "Photo: Name / StockSnap (CC0)")
```

Rules (DESIGN.md §IX amendment): objects, spaces and materials over posed
people; no photos of real clients, logos or screens with readable data;
always credited. Never hotlink: the site only loads images from itself, and
the build fails on a missing file or missing alt text.

## Motion figures

Turn a sequence, a set of numbers or a handover into a diagram that fills
as the reader scrolls through it. Write a fenced block with the language
`viz` and YAML inside; no code needed. Three types:

````markdown
```viz
type: timeline            # grouped cells lit in order (days, phases)
title: Ten working days at a glance
caption: Optional one-line caption under the figure.
groups:                   # 1–4 groups, 1–7 items each
  - label: Week one
    items:
      - { label: Mon, text: Spec locks }
      - { label: Wed, text: "Docs, runbook, bug bash" }   # quote text with commas
```

```viz
type: steps               # numbered sequence, 2–8 steps
title: What changes hands
steps:
  - title: The repository
    text: Optional supporting sentence.
```

```viz
type: stats               # 2–4 named numbers
title: The sprint in four numbers
stats:
  - value: "48 h"
    label: to get any re-scope back on your desk
```
````

Use one to three figures per post, where they make the point faster than
prose. Every number in a figure follows the same fact rules as the text. A
malformed block (wrong type, missing field, unquoted comma that creates an
extra key) fails the build with the exact problem.

## Voice and facts (from DESIGN.md Part VIII–IX)

- **Answer first.** The first paragraph states the whole point. Readers and AI search pull from the top 30% of a page.
- **Voice test, every line:** could a buyer paste it into an internal email as a reason to pick us? Short declaratives, named days, named numbers.
- **Banned:** "we craft digital experiences", "transform your vision", "elevate your brand", "we'd love to hear from you", "in today's fast-paced world", "game-changer", "unlock", "leverage", "delve", philosophy paragraphs, and any claim nobody can check.
- **Facts about TGlobal** must come from the site's own copy: `src/components/process/processContent.ts`, `src/components/faq-data.ts`, `src/components/contact/contactContent.ts`, `src/app/layout.tsx`. Don't invent prices, team sizes, client counts or results.
- **Clients:** do not name a client or quote client results. The case studies in `src/app/work/data.ts` are not signed off for publication.
- **Outside facts** (industry stats, tool behaviour) need a link to the primary source, and the source must actually say it.

## Planning

`topics.md` holds the content pillars, the backlog of upcoming posts and the log of published ones. Pick from the top of the backlog and log the post when it ships.
