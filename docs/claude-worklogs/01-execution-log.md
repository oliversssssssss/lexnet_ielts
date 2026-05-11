# 01 — Execution Log

## Phase A: Status Scan & Foundation
**Started:** 2026-05-07 | **Completed:** 2026-05-07
- Scanned full repo structure, created branch `feature/usable-mvp`
- Created CLAUDE.md, worklogs directory, updated README

## Phase B: Words Stabilization & AI Provider
**Started:** 2026-05-07 | **Completed:** 2026-05-07
- Created LlmProviderService, AiController, enrich-word endpoint
- Added enrichmentData to Lexeme, updated frontend

## Phase C: Readings Module MVP
**Started:** 2026-05-07 | **Completed:** 2026-05-07
- ReadingSession model, ReadingsModule, word matching, web pages

## Phase D: Writings Module MVP
**Started:** 2026-05-07 | **Completed:** 2026-05-07
- WritingSession model, WritingsModule, AI analysis, web pages

## Phase E: Speakings Module MVP
**Started:** 2026-05-07 | **Completed:** 2026-05-07
- SpeakingSession model, SpeakingsModule, AI scoring, web pages

## Phase F: Review Engine + Dashboard MVP
**Started:** 2026-05-07 | **Completed:** 2026-05-07
- ReviewModule with rule-driven tasks, Dashboard stats, review page

## Phase G: Stability
**Started:** 2026-05-07 | **Completed:** 2026-05-07
- All typechecks pass, all builds pass, branch pushed

## Phase H: P0 Product Restructuring
**Started:** 2026-05-11 | **In Progress**

### H1 — P0-4: DeepSeek V4 Default Provider
- Updated `.env.example`: defaults to `https://api.deepseek.com/v1`, model `deepseek-chat`
- Updated `CLAUDE.md` AI Provider Configuration section
- Updated `llm-provider.service.ts` default model
- Updated runbook env var docs
- Verified: no hardcoded API keys in repo
- **Status: COMPLETED**

### H2 — P0-1: System Lexicon Baseline
- Added fields to Lexeme model: `phonetic`, `chineseGloss`, `englishDefinition`, `sourceBookType`, `sourceBookLevel`, `topicTags`, `collocationsData`, `confusablesData`, `isCoreBookWord`, `rank`
- Created Prisma migration `20260511120849_add_lexicon_baseline_fields`
- Created `prisma/seed-lexicon.mjs` with embedded word lists (925 IELTS + 300 CET6 = 1225 words)
- Added `npm run prisma:seed:lexicon` script
- Word data organized by topic: education, environment, technology, society, health, economy, government, media, travel, work, science, arts, academic
- All words include Chinese gloss, part of speech, CEFR level, topic tags
- Data sources: Academic Word List (AWL), General Service List (GSL), CET-6 public syllabus, open IELTS preparation materials
- Expansion strategy documented — word list format supports easy import of additional JSON/CSV data
- **Status: COMPLETED**

### H3 — P0-2: Simplified Word Intake
- Created `POST /words/batch` endpoint — accepts words as text (one per line)
- Auto-creates Lexeme entries, auto-creates UserWord with familiarity=1
- Handles duplicates gracefully (reports skipped)
- Created `NewWordPageClient` with Speed Mode (textarea) and Advanced Mode (existing form)
- Updated `/words/new` page with mode toggle
- **Status: COMPLETED**

### H4 — P0-3: Memorization/Study Mode
- Created `StudiesModule` with endpoints: `GET /studies/books`, `GET /studies/session/:bookId`, `POST /studies/feedback`
- Word books: IELTS Core, CET-6 Core, My Words, Today's New, Today's Review
- Feedback system: forgot (-1 familiarity), fuzzy (0), knew (+1), mastered (+2)
- Created `/study` page with flashcard UI
- 3-screen card: front (lemma + phonetic), back (Chinese gloss + example + familiarity)
- 4-button feedback with keyboard shortcuts (1-4)
- Session complete screen with stats
- Empty state handling for all edge cases
- Updated PageShell navigation with Study link
- **Status: COMPLETED**

### H5 — P0-5: Dual-Layer Reading Analysis
- Updated `ReadingMatchResponse` type with `lexiconAnalysis` field
- Refactored `matchWords()` to match against system lexicon baseline first, then overlay user state
- Outputs 4 word groups: baseline matches, user learned, user weak (familiarity ≤ 2), suggested new
- Sorted suggestions by priority (IELTS first, then CET6)
- Updated frontend reading detail to show matched words from system lexicon
- **Status: COMPLETED**

### H6 — P0-6: IELTS Writing Scoring
- Created `analyze-writing.prompt.ts` with IELTS 4-band rubric JSON schema
- Added `analyzeWriting()` method to AiService
- Refactored `POST /writings/:id/analyze` to use proper IELTS scoring
- Updated `WritingAiAnalysis` type: overallBand, taskResponse, coherenceAndCohesion, lexicalResource, grammaticalRangeAndAccuracy
- Each band has: band score, comment, keyIssues array
- Additional fields: strengths, weaknesses, upgradeSuggestions, keyProblemSentences, unusedStudiedWords
- Updated frontend writing detail with band score cards, color-coded by band level
- **Status: COMPLETED**

### Key Findings
- Prisma strict mode requires class property initializers — used defaults in BatchCreateWordsResult
- Seed-lexicon.mjs imported 1225 words with 0 failures
- All typechecks pass across all 4 workspaces
- Studies module integrates with existing review engine via shared familiarity scale
- Reading analysis now works with 0 user words (uses system lexicon baseline)
