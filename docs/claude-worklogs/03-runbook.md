# 03 — Runbook

## Prerequisites

- Node.js 18+
- Docker Desktop (for PostgreSQL)
- Git

## Quick Start

```bash
# 1. Clone and install
git clone https://github.com/oliversssssssss/lexnet_ielts.git
cd lexnet_ielts
git checkout feature/usable-mvp
npm install

# 2. Configure environment
cp .env.example .env
# Edit .env if needed (different ports, credentials, LLM keys)

# 3. Start database
npm run db:up

# 4. Initialize database
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed

# 5. Start services (in separate terminals)
npm run dev:api    # Terminal 1 — API on :3001
npm run dev:web    # Terminal 2 — Web on :3000
```

## URLs

| Service | URL |
|---|---|
| Web App | http://localhost:3000 |
| API | http://localhost:3001/api |
| Health Check | http://localhost:3001/api/health |
| Words List | http://localhost:3000/words |
| New Word | http://localhost:3000/words/new |
| AI Enrich | POST http://localhost:3001/api/ai/enrich-word |
| Readings List | http://localhost:3000/readings |
| New Reading | http://localhost:3000/readings/new |
| Writings List | http://localhost:3000/writings |
| New Writing | http://localhost:3000/writings/new |
| Speakings List | http://localhost:3000/speakings |
| New Speaking | http://localhost:3000/speakings/new |
| Review | http://localhost:3000/review |
| API Stats | GET http://localhost:3001/api/stats |

## Database

```bash
npm run db:up          # Start PostgreSQL container
npm run db:down        # Stop PostgreSQL container
npm run db:logs        # Tail PostgreSQL logs
npm run prisma:generate # Regenerate Prisma client
npm run prisma:migrate  # Run dev migrations
npm run prisma:seed     # Seed mock owner user
```

### Database Migration: Missing Column Fix

**Problem:** After pulling commits that modify `prisma/schema.prisma`, the generated Prisma client may reference columns that don't yet exist in your local database. This produces errors like:

```
The column UserWord.lastTestedAt does not exist in the current database
```

**Root cause:** The schema was updated in a code commit, but your local database was created from an older migration and hasn't been upgraded.

**Fix (choose one):**

```bash
# Option A — If Docker is running and you can use prisma migrate dev:
npm run db:up
npm run prisma:migrate
npm run prisma:seed

# Option B — If Docker is available but prisma migrate dev can't resolve drift:
npm run db:up
npx prisma migrate deploy
npm run prisma:generate

# Option C — Manual SQL (if you have psql / DB client access):
# Connect to your database and run:
#   ALTER TABLE "UserWord" ADD COLUMN "lastTestedAt" TIMESTAMP(3);
# Then:
npm run prisma:generate

# Option D — Reset (destructive, only for dev):
npm run db:down
npm run db:up
npm run prisma:migrate
npm run prisma:seed
```

**After fix, verify:**
```bash
curl http://localhost:3001/api/stats
# Should return JSON without errors
```

### Migration History

| Migration | What it adds |
|---|---|
| `20260416000100` | Base words schema |
| `20260507000100` | Lexeme enrichment data fields |
| `20260507000200` | Reading/Writing/Speaking session models |
| `20260511120849` | Lexicon baseline fields (rank, isCoreBookWord, etc.) |
| `20260511134359` | Usage scene tags on Lexeme |
| `20260511140434` | UserWord source tracking (sourceContext, masteryDimensions) |
| `20260512000000` | **UserWord.lastTestedAt** — added for test phase tracking |

## Environment Variables

See `.env.example` for all variables. Key ones:
- `DATABASE_URL` — PostgreSQL connection string
- `NEXT_PUBLIC_API_BASE_URL` — API URL for browser client
- `PORT` — API server port (default 3001)
- `WEB_APP_URL` — Web app URL for CORS (default http://localhost:3000)
- `LLM_BASE_URL` — OpenAI-compatible API base URL (default: DeepSeek V4 `https://api.deepseek.com/v1`)
- `LLM_API_KEY` — API key for LLM provider (optional, required for AI features)
- `LLM_MODEL` — Model name (default: `deepseek-chat` for DeepSeek V4)

## Smoke Tests

### Words
1. GET `http://localhost:3001/api/health` → 200 OK
2. GET `http://localhost:3001/api/words?page=1&pageSize=5&sort=latest` → paginated list
3. POST `http://localhost:3001/api/words` with `{"lemma":"abandon","familiarity":2,"requestEnrichment":true}` → created
4. Open `http://localhost:3000/words` → see list
5. Open `http://localhost:3000/words/new` → create form
6. Click into a word detail → see detail page
7. Edit familiarity/note → updates
8. Delete word → redirects to list

## Build & Typecheck

```bash
npm run typecheck    # Type-check all workspaces
npm run build        # Build all workspaces
```
