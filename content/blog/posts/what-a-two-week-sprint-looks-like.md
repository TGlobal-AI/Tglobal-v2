---
title: "What a two-week sprint at TGlobal looks like, day by day"
accent: "day by day"
description: "Ten working days from a one-page scope to production: what happens each day of a TGlobal sprint, what you get at the end, and who owns it."
date: 2026-12-30
author: TGlobal
tags:
  - Process
  - Sprints
cover:
  src: /blog/what-a-two-week-sprint-looks-like/cover.webp
  alt: "Frosted glass steps rising from left to right on a lavender surface, each one glowing a brighter violet, the last lit electric indigo"
  width: 1344
  height: 768
  credit: "AI-generated image (FLUX.1 Krea)"
---

A TGlobal sprint is ten working days. It starts with a one-page statement of work on Monday and ends with a live, reviewed release on the second Friday. Cost, deadline and scope are fixed before any code is written. Everything we build lands in your repository and your cloud from the first commit.

This post walks through those ten days in order, so you know exactly what to expect before you book the first one.

```viz
type: stats
title: The sprint in four numbers
stats:
  - value: "10 days"
    label: of work, from locked scope to live release
  - value: "1 page"
    label: statement of work, with risks named and priced
  - value: "48 hours"
    label: to get any re-scope back on your desk
  - value: "2 weeks"
    label: of guardrails after launch, included
```

## Before day one: the one-page scope

Every sprint starts from a statement of work that fits on one page. It names three things: the goal, the constraint, and what "shipped" means for this sprint. It also carries a risk log, with each risk named and priced.

```viz
type: visual
eyebrow: Before day one
title: One page. Everything agreed.
image: /blog/what-a-two-week-sprint-looks-like/one-page-scope.webp
alt: A single frosted glass sheet etched with violet plan lines, pinned at one corner, floating over a lilac surface
points:
  - "The goal: what this sprint is for"
  - "The constraint: what it has to fit inside"
  - "What \"shipped\" means, in plain words"
  - A risk log, each risk named and priced
caption: AI-generated image (FLUX.1 Krea)
```

Fixed cost, fixed deadline, fixed scope. If something new comes up mid-sprint, it becomes the next sprint. It never becomes a surprise invoice. Any re-scope lands back on your desk within 48 hours.

```viz
type: timeline
title: Ten working days at a glance
caption: Week one builds a vertical slice on staging. Week two hardens it and ships it behind a feature flag.
groups:
  - label: Week one
    items:
      - { label: Mon, text: Spec locks }
      - { label: Tue, text: API and UI in parallel }
      - { label: Wed, text: Tests green }
      - { label: Thu, text: Scope hard stop }
      - { label: Fri, text: Demo on staging }
  - label: Week two
    items:
      - { label: Mon, text: Edge cases and telemetry }
      - { label: Tue, text: Review and quality gates }
      - { label: Wed, text: "Docs, runbook, bug bash" }
      - { label: Thu, text: Flagged deploy }
      - { label: Fri, text: Live and reviewed }
```

## Week one: build the vertical slice

The first week goes from an empty branch to a working slice running on staging. Progress is posted every day, asynchronously, so you never need a status meeting to know where things stand.

```viz
type: visual
eyebrow: Week one
title: From empty branch to a working slice
image: /blog/what-a-two-week-sprint-looks-like/week-one.webp
alt: A single glowing violet glass column slicing down through five stacked frosted layers
points:
  - "Mon: the spec turns into tickets and branches; scope stops moving"
  - "Tue: API and UI built side by side, neither waits"
  - "Wed: tests green"
  - "Thu: hard stop on scope; extras move to the next sprint"
  - "Fri: five-minute demo on staging with real data, sent before you ask"
caption: AI-generated image
```

## Week two: harden it and ship it

The second week takes that slice from "works on staging" to "safe in production".

```viz
type: visual
eyebrow: Week two
title: From "works on staging" to "safe in production"
image: /blog/what-a-two-week-sprint-looks-like/week-two.webp
alt: A polished glass cube under a glowing transparent violet dome, with a small glass switch turned on beside it
points:
  - "Mon: edge cases, performance work and telemetry hooks"
  - "Tue: code review, test coverage, quality gates locked"
  - "Wed: docs written, runbook updated, bug bash"
  - "Thu: deploy behind a feature flag that controls the ramp"
  - "Fri: live, reviewed, ready for the next sprint"
caption: AI-generated image
```

## Where AI fits, and where it doesn't

AI writes the first draft of most of the code. Senior engineers review, test and sign every merge. Nothing reaches production without a green pipeline and a human name on the review.

```viz
type: compare
title: Who does what
columns:
  - label: AI drafts
    items:
      - The first draft of most of the code
      - "Cheap first drafts, so the calendar holds"
  - label: Senior engineers decide
    items:
      - "Review, test and sign every merge"
      - Nothing ships without a green pipeline
      - A human name on every review
```

That split is the reason the calendar above holds. The first draft is cheap, so the expensive time goes on review, testing and production safety.

## What you own at the end

At the end of the sprint, these are yours:

```viz
type: steps
title: What changes hands
steps:
  - title: The repository
    text: It lives in your organisation from the first commit, with CI green before the first demo.
  - title: Architecture decision records
    text: Every tradeoff written down and dated, so the next engineer knows why things are the way they are.
  - title: An observability dashboard
    text: Errors, latency and cost on one screen, with alerts wired to your phone, not ours.
  - title: The runbook
    text: Deploy, rollback and on-call, documented well enough that your team can run it without us.
```

After launch: Friday deploy, Sunday on-call, and two weeks of guardrails. Included, not billed.

## If you want to stop after one sprint

You can. Give two weeks' notice between sprints and there is no cancellation penalty. You keep everything listed above, and because it lives in your accounts from day one, there is nothing to hand back.

```viz
type: visual
eyebrow: No lock-in
title: Stop whenever you want
image: /blog/what-a-two-week-sprint-looks-like/stop.webp
alt: A two-tier frosted glass podium with a glass sphere, a small cube and a thin glowing ring on a lilac background
points:
  - "Two weeks' notice between sprints"
  - No cancellation penalty
  - "You keep everything: it is already in your accounts"
caption: AI-generated image
```

## Next step

Send us three things: the goal, the constraint, and what "shipped" means to you. You'll get a fixed-cost, two-week sprint plan back within 48 hours.

```viz
type: visual
eyebrow: Next step
title: Three answers, one plan in 48 hours
image: /blog/what-a-two-week-sprint-looks-like/next-step.webp
alt: Three floating frosted glass cards joined by a thin violet line of light that leads to a glowing indigo sphere
points:
  - Your goal
  - Your constraint
  - "What \"shipped\" means to you"
  - "Back within 48 hours: a fixed-cost, two-week sprint plan"
caption: AI-generated image
```
