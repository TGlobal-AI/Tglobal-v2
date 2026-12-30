---
name: site-content
description: Edit or audit content on tglobal.in other than blog posts — FAQ answers, process copy, contact copy, footer, page titles and descriptions, share images, sitemap and robots. Use when asked to change wording on the site, update SEO metadata, add a page to the sitemap, refresh outdated claims, or run a content health check.
---

# Site content

Copy is kept in data files, separate from layout. Change the data file, not
the JSX, wherever one exists. Every edit must pass the voice test and the
banned list in `DESIGN.md` Part VIII–IX.

## Where each piece of content lives

| Content | File |
|---|---|
| Blog posts, topics, authoring rules | `content/blog/` (use the `weekly-blog` skill to publish) |
| Homepage FAQ | `src/components/faq-data.ts` |
| /process copy (ten days, terms, objections) | `src/components/process/processContent.ts` |
| Contact and booking copy | `src/components/contact/contactContent.ts`, `ledgerContent.ts` |
| Case studies (/work) | `src/app/work/data.ts` (detail pages are noindex until client sign-off) |
| Capabilities | `src/components/capabilities/data.ts` |
| Footer links and text | `FOOTER_CONTENT` in `src/components/Footer.tsx` |
| Navbar links | `NAV_LINKS` in `src/components/Navbar.tsx` (seven links; re-measure 1024px before adding more) |
| Privacy policy | `src/app/privacy/content.ts` (bump `POLICY_LAST_UPDATED`; legal review first) |
| Site title, description, Organization schema | `src/app/layout.tsx` |
| Per-page title/description | `metadata` export in each `src/app/<route>/page.tsx` or `layout.tsx` |
| Share images | `opengraph-image.tsx` beside each route |
| Indexing gates | `src/app/sitemap.ts` + `src/app/robots.ts` (change both together) |

## Rules

- Facts about TGlobal must stay consistent across files. When you change a
  claim (a number, a timeline, a guarantee), grep the whole `src/` and
  `content/` tree for the old wording and update every copy.
- Titles: plain page name only; the root layout appends " · TGlobal".
- Descriptions: 140–160 characters, answer-first.
- Never name a client or publish client results without written sign-off.
- New routes go in the sitemap only when they return 200 and are ready to index.

## Content health check

When asked to audit content, run the site locally (`npm run build && npm run start`)
and check:

1. Every sitemap URL returns 200 (`/sitemap.xml`).
2. Every page has a unique `<title>` and meta description of 140–160 characters.
3. No internal link 404s (blog posts included).
4. Each blog post's facts still match `processContent.ts` and `faq-data.ts`.
5. `/blog/rss.xml` lists every post and validates as RSS 2.0.

Report findings as a list; fix only what you were asked to fix.

## Shipping content changes

Content edits go on a branch from `main` and through a pull request into
`main`, because merging to `main` deploys the live site. Run
`npm run preflight` and `npm run build` before opening the PR. The only
exception is the weekly blog post, which the `weekly-blog` skill pushes to
`main` directly by design.
