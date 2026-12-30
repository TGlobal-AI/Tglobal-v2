---
title: "What a two-week sprint at TGlobal looks like, day by day"
accent: "day by day"
description: "Ten working days from a one-page scope to production: what happens each day of a TGlobal sprint, what you get at the end, and who owns it."
date: 2026-12-30
author: TGlobal
tags:
  - Process
  - Sprints
---

A TGlobal sprint is ten working days. It starts with a one-page statement of work on Monday and ends with a live, reviewed release on the second Friday. Cost, deadline and scope are fixed before any code is written. Everything we build lands in your repository and your cloud from the first commit.

This post walks through those ten days in order, so you know exactly what to expect before you book the first one.

## Before day one: the one-page scope

Every sprint starts from a statement of work that fits on one page. It names three things: the goal, the constraint, and what "shipped" means for this sprint. It also carries a risk log, with each risk named and priced.

Fixed cost, fixed deadline, fixed scope. If something new comes up mid-sprint, it becomes the next sprint. It never becomes a surprise invoice. Any re-scope lands back on your desk within 48 hours.

## Week one: build the vertical slice

The first week goes from an empty branch to a working slice running on staging.

- **Monday: spec locks.** The spec turns into tickets and branches. Nothing in the scope moves after this.
- **Tuesday: parallel push.** API and UI work run side by side, so neither waits on the other.
- **Wednesday: tests green.** The day's progress is posted asynchronously, so you never need a status meeting to know where things stand.
- **Thursday: hard stop on scope.** Anything that won't make the sprint is either locked in or explicitly moved to the next one.
- **Friday: demo.** The slice runs on staging and we record a five-minute demo with real data. It is sent before you ask for it.

## Week two: harden it and ship it

The second week takes that slice from "works on staging" to "safe in production".

- **Monday:** edge cases, performance work, and telemetry hooks.
- **Tuesday:** code review, test coverage, and quality gates locked.
- **Wednesday:** documentation written, the runbook updated, and a bug bash.
- **Thursday:** deploy, behind a feature flag that controls the ramp.
- **Friday:** live, reviewed, and ready for the next sprint.

## Where AI fits, and where it doesn't

AI writes the first draft of most of the code. Senior engineers review, test and sign every merge. Nothing reaches production without a green pipeline and a human name on the review.

That split is the reason the calendar above holds. The first draft is cheap, so the expensive time goes on review, testing and production safety.

## What you own at the end

At the end of the sprint, these are yours:

- **The repository.** It lives in your organisation from the first commit, with CI green before the first demo.
- **Architecture decision records.** Every tradeoff written down and dated, so the next engineer knows why things are the way they are.
- **An observability dashboard.** Errors, latency and cost on one screen, with alerts wired to your phone, not ours.
- **The runbook.** Deploy, rollback and on-call, documented well enough that your team can run it without us.

After launch: Friday deploy, Sunday on-call, and two weeks of guardrails. Included, not billed.

## If you want to stop after one sprint

You can. Give two weeks' notice between sprints and there is no cancellation penalty. You keep everything listed above, and because it lives in your accounts from day one, there is nothing to hand back.

## Next step

Send us three things: the goal, the constraint, and what "shipped" means to you. You'll get a fixed-cost, two-week sprint plan back within 48 hours.
