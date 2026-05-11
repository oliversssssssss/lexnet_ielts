# 00 — Master Brief

## Current Goal

Deliver a **production-quality single-user IELTS study system** that goes beyond technical MVP to provide real value: built-in word books, simplified word intake, flashcard memorization, dual-layer reading analysis, and IELTS band-scored writing feedback.

## Repository Status (as of 2026-05-11)

- **Branch:** `feature/usable-mvp`
- **Remote:** `origin` = `https://github.com/oliversssssssss/lexnet_ielts.git`
- **Current state:** P0 product restructuring in progress. System lexicon baseline imported (1225 words). Study mode, batch word input, IELTS writing scoring, and dual-layer reading analysis all implemented. All typechecks pass.

## Product Restructuring Scope (P0)

1. **P0-1: System Lexicon Baseline** — IELTS + CET6 core word books imported as system-level lexemes (~1225 words)
2. **P0-2: Simplified Word Intake** — Speed mode with batch input, auto-enrich, auto-create user words
3. **P0-3: Memorization/Study Mode** — Flashcard-based study with 4-button feedback (forgot/fuzzy/knew/mastered)
4. **P0-4: DeepSeek V4 Default** — All config, docs, and code defaults updated
5. **P0-5: Dual-Layer Reading Analysis** — Match against system lexicon + user state, output 4 word groups
6. **P0-6: IELTS Writing Scoring** — 4-band rubric (TR, CC, LR, GRA + Overall), structured output

## P1 Scope (Upcoming)

- Speaking report enhancements (vocabulary usage rate, topic gaps)
- Review source attribution (from reading/writing/speaking)
- Dashboard upgrade to learning panel

## Key Constraints

- **Single user only** — no multi-tenant auth
- **Monorepo with npm workspaces** — do not change package manager
- **NestJS + Fastify** — do not switch to Express
- **Next.js 14 App Router** — do not downgrade to Pages Router
- **PostgreSQL 16 via Docker** — preferred local path
- **Incremental on existing code** — no rewrites
- **No real API keys assumed** — graceful degradation required
- **Open-license word lists only** — no copyrighted content

## Phase Plan

| Phase | Goal | Status |
|---|---|---|
| A | Status scan, CLAUDE.md, worklogs, README update | DONE |
| B | Stabilize words flow, fix blockers | DONE |
| C | Readings module MVP (upload, report, word matching) | DONE |
| D | Writings module MVP (input, AI analysis, report) | DONE |
| E | Speakings module MVP (transcript, scoring, report) | DONE |
| F | Review + Dashboard MVP | DONE |
| G | Stability, typecheck, build, bug fixes, push | DONE |
| H | P0 Product Restructuring (lexicon, study, batch input, reading v2, writing v2) | IN PROGRESS |
| I | P1 Enhancements (speaking, review v2, dashboard v2) | PLANNED |
