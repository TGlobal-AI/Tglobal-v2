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
- Images go in `public/blog/<slug>/` and are referenced as `/blog/<slug>/name.webp`, with real alt text. Text-only posts are fine.
- External links open in a new tab automatically.

## Voice and facts (from DESIGN.md Part VIII–IX)

- **Answer first.** The first paragraph states the whole point. Readers and AI search pull from the top 30% of a page.
- **Voice test, every line:** could a buyer paste it into an internal email as a reason to pick us? Short declaratives, named days, named numbers.
- **Banned:** "we craft digital experiences", "transform your vision", "elevate your brand", "we'd love to hear from you", "in today's fast-paced world", "game-changer", "unlock", "leverage", "delve", philosophy paragraphs, and any claim nobody can check.
- **Facts about TGlobal** must come from the site's own copy: `src/components/process/processContent.ts`, `src/components/faq-data.ts`, `src/components/contact/contactContent.ts`, `src/app/layout.tsx`. Don't invent prices, team sizes, client counts or results.
- **Clients:** do not name a client or quote client results. The case studies in `src/app/work/data.ts` are not signed off for publication.
- **Outside facts** (industry stats, tool behaviour) need a link to the primary source, and the source must actually say it.

## Planning

`topics.md` holds the content pillars, the backlog of upcoming posts and the log of published ones. Pick from the top of the backlog and log the post when it ships.
