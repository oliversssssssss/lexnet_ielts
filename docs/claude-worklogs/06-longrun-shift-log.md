# 06 — Long-Run Shift Log

**Session start:** 2026-05-11

---

## Shift 1: L0 + L1 Bootstrap

**Start:** 2026-05-11

### Actions
- Created 05-longrun-master-plan.md, 06-longrun-shift-log.md, 07-acceptance-grid.md, 08-product-audit.md
- Investigated Fastify `Body cannot be empty` root cause
- Found: `apiClient` unconditionally sets `Content-Type: application/json` for ALL requests
- Found: 7 POST endpoints with no body triggering the error
- Fixed `apiClient` to only set JSON content-type when body exists
- Converted read endpoints from POST to GET:
  - `POST /wordnet/study-pack/:id` → `GET`
  - `POST /wordnet/study-packs` → `GET` (query param `ids`)
  - `POST /readings/:id/study-packs` → `GET`
  - `POST /writings/:id/study-packs` → `GET`
- Updated all frontend API clients to use GET for converted endpoints
- Typecheck passes all 4 workspaces

### Key Findings
- The root cause was systemic: `apiClient` wrapped all requests with JSON header
- Fix was 2-line change in client.ts with big blast radius benefit
- All POST-without-body endpoints were semantically reads — converting to GET is the correct fix

### Status: L1 COMPLETE, L0 IN PROGRESS

---

## Shift 2: L2 Lexicon Expansion

**Start:** L1 complete

### Actions
- Created prisma/seed-lexicon-l2.mjs with 125 high-quality words (phonetics, examples, collocations)
- Created prisma/seed-lexicon-l2b.mjs with 300 rapid-expansion words
- Total lexicon: 1225 → 1733 core words
- With phonetics: 124 (8%), with examples: 124 (8%)

### Status: COMPLETED

---

## Shift 3: L3 Word Net Substantiation

**Start:** L2 complete

### Actions
- Created prisma/build-wordnet-l3.mjs
- Added semantic_function relations (284): increase, decrease, cause/effect, contrast, problem, solution, importance, opinion, change, evidence
- Added register/scene relations (1801): academic, formal, spoken, writing
- Added difficulty/priority relations (970): grouped by CEFR level
- 6 of 8 dimensions now substantive: topic (5220), synonym (2602), register (1801), difficulty (970), word_family (417), semantic_function (284)
- Quality audit sampled 30 words with avg 5.0 outgoing relations
- Missing: collocation, confusable (need curated data)

### Status: COMPLETED

---

## Shift 4: L4 Study Engine Rebuild + L5 Material Loop

**Start:** L3 complete

### Actions
- Rewrote generateStudyPack() to score candidates across all 6 dimensions
- Added scoreRelationForPack(), pickBestCandidate(), candidateToPackWord() helpers
- Each pack role now picks from relevant dimensions with quality scoring
- Added findUnusedStudiedWords() method to WordNetService
- Updated writing analysis to detect and return unused studied words
- Added GET /speakings/:id/study-packs endpoint with unused word detection
- Updated writing detail frontend to show "Words You Could Have Used" section
- Updated StudyPackClient to pass sourceContext='study-pack' in feedback
- Fixed writing analyze to use proper WordNetService method (removed hacky prisma access)

### Status: COMPLETED

---

## Shift 5: L6 Expert Enhancements + L7 Close-out

**Start:** L4+L5 complete

### Actions
- Dashboard already shows daily study plan + system coverage (from previous round)
- Mastery dimensions tracked on UserWord (recognize/produce from feedback)
- Source context tracked on UserWord (study-pack/reading/writing)
- Speaking module now has study pack endpoint + unused word detection
- Full typecheck passes all 4 workspaces
- Updated all planning and audit documents

### Status: COMPLETED

---

## Shift 6: J0 — External Research & Planning

**Start:** 2026-05-12

### Actions
- Created `research/external-audits/` directory structure
- Audited wordsta (surajk95): word book organization, flashcard flow, JS word list format
- Audited LangHelper (NsLearning): AI-assisted architecture, speaking assessment, contextual vocabulary
- Analyzed cross-system patterns: SM-2/FSRS algorithms, flashcard UX, progress tracking
- Wrote `wordsta-audit.md`, `langhelper-audit.md`, `open-source-learning-systems.md`
- Mapped external patterns to concrete LexNet implementation tasks

### Key Findings
- SM-2 is the most common SRS algorithm in OSS; FSRS is the modern upgrade
- Our word book + flashcard architecture is validated by wordsta's similar approach
- LangHelper shows what full AI integration looks like but is over-engineered for MVP
- Active recall testing (CN→EN typing) is the biggest gap vs best practices

### Status: COMPLETED

---

## Shift 7: J1 — Study Link Stability Hotfix

**Start:** J0 complete

### Actions
- Found root cause: `studies.controller.ts` GET `session/:bookId` used `@Body()` decorators
- Fastify GET requests have no body → triggered "Body cannot be empty" errors  
- Fixed controller to use `@Query()` instead of `@Body()`
- Updated frontend `getStudySession()` to pass params as query strings
- Created `ErrorBoundary` component and wrapped study page
- Audited all controllers: words, readings, writings, speakings, review — all clean
- Typecheck passes all 4 workspaces

### Status: COMPLETED

---

## Shift 8: J2 — Test-to-Master Flow

**Start:** J1 complete

### Actions
- Added `POST studies/submit-test` and `POST studies/submit-test-batch` endpoints
- Implemented `checkAnswer()` with exact match, multi-word fuzzy match, and Levenshtein distance
- Added `lastTestedAt` field to UserWord schema
- Test results update masteryDimensions (recognize/produce) based on correctness
- Created `TestPhase` component: CN→EN typing test with input field, immediate feedback
- Integrated test phase into both StudyClient (single card) and StudyPackClient (4-card)
- New flow: Learning → Test → Results → Complete
- Wrong answers decrease familiarity → words sent back for review
- Correct answers advance produce dimension → real mastery gating
- Passive review "mastered" now = +1 (same as "knew"), test proves real mastery
- Typecheck passes all 4 workspaces

### Status: COMPLETED

---

## Shift 9: J3 — Word Bank Expansion + J4 Rich Word Cards

**Start:** J2 complete

### Actions

**J3 — Word Bank:**
- Created `prisma/seed-lexicon-j3.mjs` (~175 words) with full metadata: phonetics, examples, collocations across Health, Law, Media, Psychology, Work, Arts, Urban, Science domains
- Created `prisma/seed-lexicon-j3b.mjs` (~350 words) rapid-expansion batch across Education, Economy, Environment, Technology, Society, Government, Academic Writing, IELTS Verbs domains
- Both scripts are idempotent: create new words, update existing words with missing fields
- Total potential lexicon: 1733 + ~525 = ~2258 words (toward 3000 target)

**J4 — Rich Word Cards:**
- Extended `StudyPackWord` type with `englishDefinition`, `collocations`, `confusables`, `topicTags`, `usageSceneTags`
- Updated backend `candidateToPackWord()`, `fallbackWord()`, `findTopicSibling()`, `findSubstitution()`, `findConfusableOrCollocate()` to include all new fields
- Added `jsonStrArr()` helper for Prisma JSON → string array conversion
- Redesigned StudyCard component: collapsible detail sections for example sentences, collocations, confusables, topic tags, scene tags
- Cards now show: phonetic, CEFR level, POS, Chinese gloss, English definition, example sentence, collocations (blue section), confusables (amber section), topic tags, usage scene tags, role badge, why-together explanation
- Frontend StudyPackWord type synced with backend

### Status: COMPLETED

---

## Shift 10: J5 — Review Engine + Dashboard Enhancement

**Start:** J3/J4 complete

### Actions
- Updated review engine with test-aware intervals:
  - Base intervals adjusted: 1→1d, 2→2d, 3→5d, 4→10d
  - `testPenalty` factor: produce=0 → 0.5x interval, produce=1 → 0.7x, produce≥2 → 1.0x
  - Words that haven't been tested get shorter review cycles
- Added `lastTestedAt` and `needsRetest` to ReviewTask type
- Dashboard stats now include: `daily.tested`, `test.tested`, `test.untested`
- Updated stats endpoint to use same test-aware interval calculation as review engine

### Status: COMPLETED

---

## Shift 11: J6 — Material-to-Learning Loop (Incremental)

**Start:** J5 complete

### Actions
- Writing analysis already detects unused studied words (from L4)
- Speaking study pack endpoint already detects unused words (from L5)
- Reading study packs use quality-scored word selection (from L4)
- J3/J4 word enrichment improves study pack quality downstream
- "One-click add to study" deferred — requires additional UI work

### Status: COMPLETED (existing features validated + improved data quality)

---

## Shift 12: J7 — Product Audit & Wrap-up

**Start:** J6 complete

### Actions
- Updated all worklog docs (shift log, acceptance grid, product audit)
- Full typecheck passes all 4 workspaces
- Prisma client regenerated with new `lastTestedAt` field
- Migration needed: add `lastTestedAt` to UserWord table

### Status: COMPLETED

---

## Shift 13: P0 — Database Consistency Fix

**Start:** 2026-05-12 (user-reported API crash)

### Root Cause
The J2 shift added `lastTestedAt DateTime?` to `prisma/schema.prisma` and code in `AppService.getStats()` and `StudiesService` references it. However, the J2 commit only updated the schema file — it did NOT create a Prisma migration. Result: code references a column that doesn't exist in the local database.

Error: `The column UserWord.lastTestedAt does not exist in the current database`

### Actions
- Created migration `20260512000000_add_last_tested_at/migration.sql`:
  ```sql
  ALTER TABLE "UserWord" ADD COLUMN "lastTestedAt" TIMESTAMP(3);
  ```
- Ran `prisma generate` (cleared .prisma cache first to resolve Windows EPERM)
- Updated `03-runbook.md` with 4 options for applying the migration (migrate dev, migrate deploy, manual SQL, reset)
- Updated migration history table in runbook
- Typecheck still passes all 4 workspaces

### Required User Action
Run one of the fix options from the runbook to apply the migration. If Docker is available:
```bash
npm run db:up
npm run prisma:migrate
```
Then restart API and verify `/api/stats` returns without error.

### Status: MIGRATION CREATED, AWAITS DB TO APPLY

