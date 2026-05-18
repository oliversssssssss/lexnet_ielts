# CLAUDE.md — LexNet IELTS

## Project Overview

LexNet IELTS is a desktop-first web application for IELTS self-study, built around a personal English knowledge network and AI-assisted review. The current goal is to deliver a **single-user usable MVP** covering words, readings, writings, speakings, review, and dashboard.

**Current phase:** N-track — graph-driven learning system. N1 unified lexicon importer, N2 rich enrich pipeline + foldable study cards, N3 Obsidian-style vocabulary graph view shipped. Next: N4 (FSRS review engine) → N5 (pack quality) → N6 (provider registries).

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14 (App Router) + TypeScript 5.5 + Tailwind CSS 3.4 + React Query 5 |
| Backend | NestJS 10 + Fastify 4 (NOT Express) |
| ORM | Prisma 5 (PostgreSQL) |
| Database | PostgreSQL 16 (Docker) |
| Queue | BullMQ 5 + Redis (declared, not yet active) |
| Package manager | npm workspaces (monorepo) |
| Language | TypeScript 5.5, strict mode |

## Directory Structure

```
apps/api/                       NestJS + Fastify backend API
apps/web/                       Next.js App Router frontend
packages/shared-types/          Shared DTO/type definitions
packages/prompts/               Centralized AI prompt templates
prisma/                         Schema + migrations + seed scripts
prisma/lib/lexicon-importer.mjs Unified lexicon importer (N1) — use this for new sources
prisma/sources/                 Source word lists (.json/.txt) + SOURCES.md license table
prisma/enrich-lexicon-n2.mjs    Batch enrichment worker (DeepSeek)
prisma/fix-lexicon-json-strings.mjs  Legacy JSON-string column migration
docs/codex-reports/             Historical per-round implementation reports
docs/claude-worklogs/           Master brief, shift log, acceptance grid, product audit
research/external-audits/       OSS learning system audits (v1, v2, v3 GitHub surveys)
.claude/skills/                 Project-local skills (lexicon-seed-pipeline, wordnet-edge-builder, study-loop-invariants, enrich-worker)
```

## Architecture Patterns

### Backend (NestJS + Fastify)

- **Module pattern:** Feature modules follow `Module → Controller → Service → Repository` layering.
- **PrismaService** (`apps/api/src/prisma/`) extends `PrismaClient`, is `@Global()`, manages lifecycle.
- **DTOs** use `class-validator` + `class-transformer` decorators with `ValidationPipe` (whitelist, transform, forbidNonWhitelisted).
- **Error format** unified through `WordsHttpExceptionFilter` → structured `ApiErrorResponse`.
- **No authentication** — uses hardcoded `MOCK_CURRENT_USER` (`local-owner`).
- **Fastify** adapter, NOT Express. Port 3001. CORS configured via `WEB_APP_URL`.

### Frontend (Next.js 14 App Router)

- **Hybrid rendering:** Server components as page shells, client components for interactivity.
- **Data fetching:** React Query (staleTime: 60s, refetchOnWindowFocus: false) via custom hooks in `lib/api/`.
- **API client:** `apiClient<T>()` wrapper over fetch, base URL from `NEXT_PUBLIC_API_BASE_URL`.
- **Styling:** Tailwind CSS with custom design tokens (ink/slate/mist/accent, serif fonts, paper-like aesthetic).
- **No route handlers, no server actions** — all API calls go through the separate backend.

### Shared Packages

- `@lexnet/shared-types` — DTO interfaces, API error types, auth types, word domain types.
- `@lexnet/prompts` — AI prompt templates with JSON Schema validation.

### Database Models

7 tables: `User`, `Lexeme` (system vocabulary), `UserWord` (per-user familiarity + mastery dimensions + enrichment state), `WordRelation` (8-dimension graph: topic/synonym/confusable/collocation/word_family/semantic_function/register/difficulty), plus per-skill session models for `ReadingSession`, `WritingSession`, `SpeakingSession`.

## Development Commands

```bash
npm install                    # Install all workspace dependencies
cp .env.example .env           # Configure environment
npm run db:up                  # Start PostgreSQL via Docker
npm run prisma:generate        # Generate Prisma client
npm run prisma:migrate         # Run migrations
npm run prisma:seed            # Seed mock owner user
npm run dev:api                # Start API on :3001
npm run dev:web                # Start web on :3000
npm run build                  # Build all workspaces
npm run typecheck              # Type-check all workspaces
```

Default URLs: Web `http://localhost:3000`, API `http://localhost:3001/api`, Health `http://localhost:3001/api/health`.

## Current Scope Boundaries

### Implemented
- Words CRUD with AI enrich via real LLM provider (N2: writes structured columns, not just JSON blob)
- Speed mode word intake — batch input, auto-enrich, one-click add
- System lexicon — 3,610+ IELTS lemmas + Oxford 3000 starter via unified importer (N1)
- Multi-dimensional word net — 11,000+ relations across 6 substantiated dimensions of 8 defined
- Study/Memorization mode — 4-card linked study packs + single card mode, 4-button feedback, CN→EN test phase
- Rich study cards with foldable sections (N2: example/collocations/confusables/tags collapsible)
- 4-word study pack generator — auto-generates related word groups (target, topic sibling, substitution, collocate)
- **Graph page (N3)** — Obsidian-style vocabulary view: lemma search, 8-dimension neighbors, dimension filters, click-to-recenter, one-click study pack
- Readings module — text input, dual-layer word matching, 4-group report, study pack generation
- Writings module — text input, IELTS 4-band AI scoring (TR/CC/LR/GRA + Overall), study pack from essay
- Speakings module — transcript input, AI scoring endpoint, study pack from transcript
- Review engine — rule-driven task generation with test-aware intervals (produce=0 → half cadence)
- Dashboard — stats overview with word counts, familiarity breakdown, daily study plan, test progress
- AI provider abstraction (OpenAI-compatible) with DeepSeek V4 as default, graceful fallback
- Unified lexicon importer (N1) at `prisma/lib/lexicon-importer.mjs` — see `.claude/skills/lexicon-seed-pipeline/SKILL.md`
- Batch enrichment worker (N2) at `prisma/enrich-lexicon-n2.mjs` — see `.claude/skills/enrich-worker/SKILL.md`
- Mock single-user flow (local-owner)
- Full navigation shell with all 8 modules

### Not yet implemented
- FSRS review algorithm (N4 plan — ts-fsrs MIT port is ready to drop in)
- Multiple-choice quiz variant for `recognize` mastery dimension (N4)
- Placement test / CEFR estimation (N3+ followup, ovlt pattern)
- Force-directed visual graph layout (N6+)
- LLM / Search / TTS provider registries (N6)
- Image/PDF upload and OCR text extraction for readings
- Real authentication (currently hardcoded mock owner)
- Redis / BullMQ workers (queue declared but not active)
- Tests (no framework configured yet)
- Multi-user support
- Audio recording for speakings

## Development Rules

1. **Incremental changes only** — do not rewrite from scratch.
2. **Respect phase boundaries** — but the current boundary is the full MVP.
3. **No pseudocode-only or empty-shell files** — every file must be functional.
4. **All AI output must pass through structured JSON validation entry points.**
5. **Prefer rule-driven logic** over agent/LLM-driven for core scheduling.
6. **Single-user scope** — do not build multi-user permissions.
7. **TypeScript strict mode** is enforced.
8. **All reports go under `docs/codex-reports/`**, all work logs under `docs/claude-worklogs/`.
9. **Lexicon imports go through `prisma/lib/lexicon-importer.mjs`.** Don't write
   another ad-hoc upsert loop. See `.claude/skills/lexicon-seed-pipeline/SKILL.md`.
10. **WordRelation edges use only the 8 canonical types.** Anything else breaks
    the graph/study-pack generator. See `.claude/skills/wordnet-edge-builder/SKILL.md`.
11. **Mastery comes from the test, not from self-rating.** `produce ≥ 1` requires
    passing a CN→EN test. See `.claude/skills/study-loop-invariants/SKILL.md`.
12. **JSON columns store native arrays/objects, not `JSON.stringify` strings.**
    Use the importer/enrich-worker; if you write directly, pass the array.

## AI Provider Configuration

Set these env vars to enable real AI (OpenAI-compatible API).
**Default provider: DeepSeek V4** via `https://api.deepseek.com/v1`.

```
LLM_BASE_URL=https://api.deepseek.com/v1
LLM_API_KEY=sk-...
LLM_MODEL=deepseek-chat
```

Also compatible with OpenAI (`https://api.openai.com/v1`, model `gpt-4o`) or any OpenAI-compatible endpoint.

If not configured, AI features gracefully degrade with clear "AI not configured" messaging.

## Git Conventions

- Branch: `feature/usable-mvp`
- Commits: conventional commits (`feat:`, `fix:`, `docs:`, `chore:`)
- Push to `origin` whenever possible
