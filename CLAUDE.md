# CLAUDE.md — LexNet IELTS

## Project Overview

LexNet IELTS is a desktop-first web application for IELTS self-study, built around a personal English knowledge network and AI-assisted review. The current goal is to deliver a **single-user usable MVP** covering words, readings, writings, speakings, review, and dashboard.

**Current phase:** MVP delivery (evolved from Phase 1D words-only vertical slice).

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
apps/api/             NestJS + Fastify backend API
apps/web/             Next.js App Router frontend
packages/shared-types/ Shared DTO/type definitions consumed by both apps
packages/prompts/     Centralized AI prompt templates
prisma/               Prisma schema + migrations + seed script
docs/codex-reports/   Historical per-round implementation reports
docs/claude-worklogs/ Work logs, master brief, runbook, release checklist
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

4 tables: `User`, `Lexeme`, `UserWord` (join + familiarity/enrichment state), `WordRelation` (synonym/antonym/collocation/confusable/derivative).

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
- Words CRUD with AI enrich via real LLM provider
- Speed mode word intake — batch input, auto-enrich, one-click add
- System lexicon baseline — IELTS + CET6 core words (~1479 total) with Chinese gloss, PoS, CEFR, usage scenes
- Multi-dimensional word net — 8,239 relations across topic, synonym, word_family dimensions
- Study/Memorization mode — 4-card linked study packs + single card mode, 4-button feedback
- 4-word study pack generator — auto-generates related word groups (target, topic sibling, substitution, collocate)
- Readings module — text input, dual-layer word matching, 4-group report, study pack generation
- Writings module — text input, IELTS 4-band AI scoring, study pack generation from essay vocabulary
- Writings module — text input, IELTS 4-band AI scoring (TR/CC/LR/GRA + Overall), band report page
- Speakings module — transcript input, AI scoring endpoint, report page
- Review engine — rule-driven task generation (familiarity-based intervals), review page
- Dashboard — stats overview on `/` with word counts, familiarity breakdown, session links
- AI provider abstraction (OpenAI-compatible) with DeepSeek V4 as default, graceful fallback
- Prisma schema with migrations for all models (Lexeme expanded with 10 new fields)
- Mock single-user flow (local-owner)
- Full navigation shell with all 7 modules

### Not yet implemented
- Image/PDF upload and OCR text extraction for readings
- Real authentication (currently hardcoded mock owner)
- Redis / BullMQ workers (queue declared but not active)
- Tests (no framework configured yet)
- Multi-user support
- Audio recording for speakings
- Full 3000-word IELTS list expansion (currently 925 + mechanism in place)

## Development Rules

1. **Incremental changes only** — do not rewrite from scratch.
2. **Respect phase boundaries** — but the current boundary is the full MVP.
3. **No pseudocode-only or empty-shell files** — every file must be functional.
4. **All AI output must pass through structured JSON validation entry points.**
5. **Prefer rule-driven logic** over agent/LLM-driven for core scheduling.
6. **Single-user scope** — do not build multi-user permissions.
7. **TypeScript strict mode** is enforced.
8. **All reports go under `docs/codex-reports/`**, all work logs under `docs/claude-worklogs/`.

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
