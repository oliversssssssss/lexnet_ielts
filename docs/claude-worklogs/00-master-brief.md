# 00 — Master Brief

## Current Goal

Deliver a **single-user usable IELTS MVP** that covers words, readings, writings, speakings, review, and dashboard — with real AI provider integration and a clean local development experience.

## Repository Status (as of 2026-05-07)

- **Branch:** `feature/usable-mvp` (created from `main`)
- **Remote:** `origin` = `https://github.com/oliversssssssss/lexnet_ielts.git`
- **GH CLI:** Not installed
- **Base commit:** `db128a1` (phase-1d)
- **Current state:** Words + Readings + Writings + Speakings + Review + Dashboard all implemented, AI provider wired, all typechecks and builds pass. Ready for local verification.

## MVP Scope

1. **Words** — CRUD + AI enrich via real provider
2. **Readings** — Upload (image/PDF), text extraction, word matching, report
3. **Writings** — Text input, AI analysis, report, word linking
4. **Speakings** — Prompt/transcript input, AI scoring import, report
5. **Review** — Rule-driven task generation from all modules, review page
6. **Dashboard** — Minimal stats overview on `/`
7. **AI Provider** — OpenAI-compatible abstraction, env-var configurable, graceful fallback
8. **Local dev** — Clean setup flow, runbook, smoke tests

## Key Constraints

- **Single user only** — no multi-tenant auth
- **Monorepo with npm workspaces** — do not change package manager
- **NestJS + Fastify** — do not switch to Express
- **Next.js 14 App Router** — do not downgrade to Pages Router
- **PostgreSQL 16 via Docker** — preferred local path
- **Incremental on existing code** — no rewrites
- **No real API keys assumed** — graceful degradation required

## Phase Plan

| Phase | Goal | Status |
|---|---|---|
| A | Status scan, CLAUDE.md, worklogs, README update | DONE |
| B | Stabilize words flow, fix blockers | DONE |
| C | Readings module MVP (upload, report, word matching) | DONE |
| D | Writings module MVP (input, AI analysis, report) | DONE |
| E | Speakings module MVP (transcript, scoring, report) | DONE |
| F | Review + Dashboard MVP | DONE |
| G | Stability, typecheck, build, bug fixes, push | IN PROGRESS |
