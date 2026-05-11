# LexNet IELTS

LexNet IELTS is a desktop-first web application for IELTS self-study, built around a personal English knowledge network and AI-assisted review.

**Current phase:** Product restructuring — system lexicon baseline, flashcard study mode, dual-layer reading analysis, and IELTS 4-band writing scoring.

## Repository Status

- **Monorepo** (npm workspaces): NestJS API + Next.js web + shared packages
- **Database**: PostgreSQL 16 with Prisma ORM, migrations, system lexicon seed data
- **Words**: CRUD, AI enrich, speed mode batch input
- **Study**: Flashcard memorization with 4-button feedback (forgot/fuzzy/knew/mastered)
- **Readings**: Dual-layer word matching (system lexicon + user state), 4-group report
- **Writings**: IELTS 4-band AI scoring (TR, CC, LR, GRA + Overall)
- **Speakings**: Transcript input, AI scoring, report
- **Review**: Rule-driven task generation (familiarity-based intervals)
- **Dashboard**: Overview stats on landing page
- **AI Provider**: DeepSeek V4 via OpenAI-compatible API, graceful fallback
- **System Lexicon**: ~1225 IELTS + CET6 core words with Chinese gloss, PoS, CEFR

## Quick Start

```bash
npm install
cp .env.example .env
npm run db:up
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed           # Mock owner user
npm run prisma:seed:lexicon    # System vocabulary baseline
npm run dev:api                # Terminal 1 — API on :3001
npm run dev:web                # Terminal 2 — Web on :3000
```

Default URLs: Web `http://localhost:3000`, API `http://localhost:3001/api`, Health `http://localhost:3001/api/health`.

## Modules

| Module | Route | Description |
|---|---|---|
| Dashboard | `/` | Stats overview, familiarity breakdown |
| Study | `/study` | Flashcard memorization with word books |
| Review | `/review` | Spaced-repetition task queue |
| Words | `/words` | Word list, speed mode input |
| Readings | `/readings` | Text analysis with lexicon matching |
| Writings | `/writings` | IELTS band-scored writing feedback |
| Speakings | `/speakings` | Transcript scoring and analysis |

## AI Provider

Default: **DeepSeek V4** via `https://api.deepseek.com/v1` (model: `deepseek-chat`). Also compatible with OpenAI or any OpenAI-compatible endpoint.

Set `LLM_API_KEY` in `.env` to enable AI features (enrich, analysis, scoring). Without a key, non-AI flows still work and AI-dependent pages show clear "not configured" messages.

## Prisma Commands

- `npm run prisma:generate` — Refresh Prisma Client after schema changes
- `npm run prisma:migrate` — Apply dev migrations
- `npm run prisma:seed` — Seed mock owner user
- `npm run prisma:seed:lexicon` — Import IELTS + CET6 core word baseline
- `npm run typecheck` — Type-check all workspaces
- `npm run build` — Build all workspaces

## Workspace Layout

```text
apps/
  api/               NestJS + Fastify API
  web/               Next.js App Router frontend
packages/
  prompts/           Centralized AI prompt templates (enrich-word, analyze-writing)
  shared-types/      Shared DTO/type definitions
prisma/
  schema.prisma      Database schema (7 models)
  migrations/        Migration history
  seed.mjs           User seed
  seed-lexicon.mjs   System vocabulary baseline seeder
docs/
  claude-worklogs/   Master brief, execution log, open issues, runbook, release checklist
```
