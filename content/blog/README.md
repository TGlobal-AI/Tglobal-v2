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

## AI images (default for covers)

Every post should have a cover. The house style is AI-generated 3D art:
frosted glass and matte shapes on a soft white-to-lilac studio background,
lit with violet and electric indigo. One object or metaphor per image, lots
of empty space, no text, no people, no screens. `scripts/blog-image.mjs`
adds that style to every prompt, so describe only the subject:

```bash
node scripts/blog-image.mjs ai <post-slug> "Ten frosted glass steps rising left to right, each glowing brighter violet"
node scripts/blog-image.mjs ai <post-slug> "A single glass sheet etched with plan lines, pinned at one corner" --name one-page-scope
```

It uses FLUX.1 Krea [dev] on a free public Hugging Face Space (outputs may
be used commercially), saves a 1344×768 WebP under `public/blog/<slug>/`
and prints the frontmatter or Markdown to paste, with the credit
`AI-generated image (FLUX.1 Krea)`. Always open the saved file and look at
it: if a shape is warped, letters crept in or it misses the point, run it
again (a new seed is picked each run). If the free queue is busy, wait a
few minutes and retry. If it still fails, use a photo (below) or leave
`cover` out and the site draws generated cover art.

## Photos

A public-domain photo is the fallback when an AI image won't do.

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
`viz` and YAML inside; no code needed. Five types:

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

```viz
type: visual              # section poster: AI art + title + 1–5 key points
eyebrow: Week one         # optional small label
title: From empty branch to a working slice
image: /blog/<slug>/week-one.webp   # make it with: node scripts/blog-image.mjs ai <slug> "..." --name week-one
alt: What the image shows
points:
  - "Mon: the spec turns into tickets and branches"
  - "Fri: five-minute demo on staging"
caption: AI-generated image
```

```viz
type: compare             # two columns, e.g. what AI does vs what people do
title: Who does what
columns:                  # exactly 2 columns, 1–6 items each
  - label: AI drafts
    items:
      - The first draft of most of the code
  - label: Senior engineers decide
    items:
      - "Review, test and sign every merge"
```
````

Posts should read visually: give most `##` sections a figure, and use a
`visual` (with its own AI image) for the sections a reader would skim
for. A good post has one stats or timeline figure, two to five visuals and,
where it fits, a compare or steps figure. Keep points short (under ten
words each) and only say what the text around them says. Every number in a figure follows the same fact rules as the text. A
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
