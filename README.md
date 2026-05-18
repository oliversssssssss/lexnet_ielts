# LexNet IELTS

LexNet IELTS is a desktop-first web application for IELTS self-study, built around a personal English knowledge network and AI-assisted review.

**Current phase:** N-track — graph-driven learning system. N1 unified lexicon importer, N2 rich enrich pipeline + foldable cards, N3 Obsidian-style vocabulary graph view live.

## Repository Status

- **Monorepo** (npm workspaces): NestJS API + Next.js web + shared packages
- **Database**: PostgreSQL 16 with Prisma ORM, migrations, system lexicon seed data
- **Words**: CRUD, AI enrich (now fills phonetic / gloss / definition / CEFR / tags into structured columns)
- **Study**: Flashcard memorization with 4-button feedback (forgot/fuzzy/knew/mastered) + CN→EN test phase. Cards have foldable sections.
- **Graph** *(new)*: Obsidian-style vocabulary view — search a word, see neighbors across 8 relation dimensions, click any to recenter, one-click study pack.
- **Readings**: Dual-layer word matching (system lexicon + user state), 4-group report
- **Writings**: IELTS 4-band AI scoring (TR, CC, LR, GRA + Overall)
- **Speakings**: Transcript input, AI scoring, report
- **Review**: Rule-driven task generation (familiarity + test-aware intervals)
- **Dashboard**: Overview stats on landing page
- **AI Provider**: DeepSeek V4 via OpenAI-compatible API, graceful fallback
- **System Lexicon**: 3,600+ IELTS core lemmas + Oxford 3000 starter (N1); unified importer at `prisma/lib/lexicon-importer.mjs`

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
| Study | `/study` | Flashcard memorization with word books, foldable rich cards |
| Review | `/review` | Spaced-repetition task queue with test-aware intervals |
| Graph | `/graph` | Obsidian-style vocabulary graph — search, 8-dim neighbors, recenter, study |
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
- `node prisma/seed-lexicon-n1.mjs` — Import Oxford 3000 starter + IELTS-Anki list via unified importer
- `node prisma/enrich-lexicon-n2.mjs --limit 50` — Batch-fill missing fields via DeepSeek
- `node prisma/fix-lexicon-json-strings.mjs` — One-shot fix for legacy JSON.stringify columns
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
  schema.prisma                 Database schema (7 models)
  migrations/                   Migration history
  seed.mjs                      User seed (mock owner)
  seed-lexicon*.mjs             Per-phase lexicon seed scripts (l2/j3/m1/n1/…)
  lib/lexicon-importer.mjs      Unified importer (N1) — use this for new sources
  sources/                      Source word lists (.json/.txt) + SOURCES.md attribution
  enrich-lexicon-n2.mjs         Batch enrichment worker (N2)
  fix-lexicon-json-strings.mjs  Legacy JSON-string column migration
docs/
  claude-worklogs/              Master brief, shift log, acceptance grid, product audit
  codex-reports/                Historical per-round implementation reports
research/
  external-audits/              Audits of OSS learning systems (v1/v2/v3 surveys)
.claude/skills/                 Project-local skills (lexicon, wordnet, study-loop, enrich)
```
