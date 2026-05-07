# LexNet IELTS

LexNet IELTS is a desktop-first web application for IELTS self-study, built around a personal English knowledge network and an AI-assisted review workflow.

This repository is the **single-user MVP** covering words, readings, writings, speakings, review, and a dashboard overview.

Current repository status:

- **Monorepo** (npm workspaces): NestJS API + Next.js web + shared packages
- **Database**: PostgreSQL 16 with Prisma ORM, migration baseline, seed path
- **Words**: Full CRUD, AI enrich via OpenAI-compatible provider
- **Readings**: Upload (image/PDF), text extraction, word matching, report
- **Writings**: Text input, AI analysis, structured report, word linking
- **Speakings**: Prompt/transcript input, AI scoring, report
- **Review**: Rule-driven task generation from all modules
- **Dashboard**: Overview stats on landing page
- **Auth**: Single-user mock owner (local development)

## Stack

- Frontend: Next.js + TypeScript + Tailwind CSS + React Query
- Backend: NestJS + Fastify + Prisma
- Database: PostgreSQL
- Queue: Redis + BullMQ
- Storage: S3/R2 abstraction reserved for a later phase

## Workspace Layout

```text
apps/
  api/               NestJS + Fastify API for the words slice
  web/               Next.js app-router UI for the words slice
packages/
  prompts/           Centralized AI prompt templates
  shared-types/      Shared DTO/type definitions
prisma/
  schema.prisma      Active database schema
  migrations/        Baseline migration files
docs/
  codex-reports/     Per-round implementation reports
```

## Monorepo Strategy

The project uses **npm workspaces** to keep the setup minimal and stable while still allowing separate apps and shared packages.

## Current Scope

Supported in the current phase:

- words create / list / detail / profile update / delete
- Prisma schema, migration baseline, and seed path
- local PostgreSQL startup through Docker Compose
- mock current-user flow for single-user local development
- enrich-word placeholder structure without real AI calls

Not included yet:

- readings / writings / speakings / review
- full authentication
- real Redis / BullMQ workers
- real external AI integration

## Local Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env`.

3. Start PostgreSQL.

   Preferred local path:

   ```bash
   npm run db:up
   ```

   This uses `docker-compose.yml` and starts a single PostgreSQL 16 container for local development.

   If your machine already has PostgreSQL on port `5432`, update `.env` first:

   - set `POSTGRES_PORT` to a free local port
   - update `DATABASE_URL` to match the port and credentials you actually want to use

4. Generate Prisma client:

   ```bash
   npm run prisma:generate
   ```

5. Apply local development migrations:

   ```bash
   npm run prisma:migrate
   ```

6. Seed the mock owner user:

   ```bash
   npm run prisma:seed
   ```

7. Start the API:

   ```bash
   npm run dev:api
   ```

8. Start the web app:

   ```bash
   npm run dev:web
   ```

Default local addresses:

- Web: `http://localhost:3000`
- API: `http://localhost:3001/api`
- API health: `http://localhost:3001/api/health`

If API startup fails with Prisma authentication errors, the most common causes are:

- `.env` still contains default credentials that do not match your local PostgreSQL instance
- a different PostgreSQL server is already running on `localhost:5432`
- Docker Compose is not installed, so `npm run db:up` cannot start the local container

## Prisma Commands

- `npm run prisma:generate`
  Use after schema changes to refresh Prisma Client.
- `npm run prisma:migrate`
  Use for the real local development migration flow.
- `npm run prisma:db:push`
  Use only for quick prototyping when you do not need a formal migration step.
- `npm run prisma:seed`
  Seeds the fixed local mock owner user.

## Words Smoke Test

Once PostgreSQL, API, and Web are running:

1. Open `http://localhost:3000/words`
2. Open `http://localhost:3000/words/new`
3. Create a word such as:
   - lemma: `abandon`
   - familiarity: `2`
   - request enrichment: checked
4. Verify redirect to `/words/[wordId]`
5. Update the profile note or familiarity on the detail page
6. Return to `/words` and confirm the item appears in list results
7. Use search, familiarity filter, sorting, and pagination on `/words`
8. Delete the word from the detail page and confirm it disappears from the list

Minimal API smoke endpoints:

```bash
curl http://localhost:3001/api/health
```

```bash
curl "http://localhost:3001/api/words?page=1&pageSize=5&sort=latest"
```

```bash
curl -X POST http://localhost:3001/api/words ^
  -H "Content-Type: application/json" ^
  -d "{\"lemma\":\"abandon\",\"familiarity\":2,\"requestEnrichment\":true}"
```
