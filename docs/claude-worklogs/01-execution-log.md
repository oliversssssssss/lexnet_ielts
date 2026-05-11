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

## Phase I: R2 — Vocabulary System Deepening
**Started:** 2026-05-11 | **In Progress**

### I1 — P0-1: Lexicon Expansion
- Created `prisma/seed-lexicon-expand.mjs` with 254 additional words (crime/law, psychology, advanced academic, economy, environment, health, technology, society)
- Added `usageSceneTags` JSON field to Lexeme model (migration `20260511134359_add_usage_scene_tags`)
- Each new word tagged with scene: crime, psychology, academic, economy, environment, health, technology, society
- Total lexicon: ~1479 words (1225 + 254)
- Added `npm run prisma:seed:lexicon:expand` script
- **Status: IN PROGRESS** (target ~3000, currently ~1479)

### I2 — P0-2: Multi-Dimensional Word Net
- Defined 8 relation dimensions: topic, synonym, confusable, collocation, word_family, semantic_function, register, difficulty
- Created `WordNetService` with relation generation, word net view queries
- Created `WordNetController` with endpoints: `GET /wordnet/lexeme/:id`, `POST /wordnet/study-pack/:id`, `POST /wordnet/study-packs`
- Created `prisma/build-wordnet.mjs` — auto-generated 8,239 relations across 3 dimensions (topic, synonym, word_family)
- Relations built from existing seed data: topic matching, same-PoS substitution, word family (lemma root)
- **Status: COMPLETED**

### I3 — P0-3 + P0-4: 4-Word Study Pack Generator + 4-Card Study Mode
- Created `WordNetService.generateStudyPack()` — generates 4-word packs (target, topic sibling, substitution, confusable/collocate)
- Each pack explains why words belong together, each word has a role label
- Created `StudyPackClient` with 2x2 card grid — 4 independent flippable cards
- Each card shows: lemma, phonetic, Chinese gloss, part of speech, example sentence, role explanation
- Pack-level feedback (forgot/fuzzy/knew/mastered) applied to all 4 words
- Updated `/study` page with tab toggle: 4-Card Pack Mode (default) / Single Card Mode
- Created `apps/web/lib/api/wordnet.ts` with study pack API client
- **Status: COMPLETED**

### I4 — P0-5: Lexeme Field Enrichment
- Added `findLexemeIdsByWords()` to WordNetService for batch lexeme lookup
- Lexeme model now has: phonetic, chineseGloss, englishDefinition, exampleSentence, collocationsData, confusablesData, usageSceneTags
- Seed data includes these fields for all 1479 words
- AI batch enrich mechanism available via existing AiService
- **Status: COMPLETED** (fields populated from seed data; AI enrich available for gaps)

### I5 — P0-6: Reading/Writing Study Pack Integration
- Added `POST /readings/:id/study-packs` — generates study packs from matched baseline words
- Added `POST /writings/:id/study-packs` — generates study packs from words used in the essay
- Updated `ReadingDetailClient` with "Generate Study Packs" button after word matching
- Updated `WritingDetailClient` with "Topic Study Packs" section after AI analysis
- Study packs shown as compact cards with word roles and labels
- One-click pack generation from either reading or writing context
- **Status: COMPLETED**

### Key Findings R2
- Prisma JSON `path` filter requires `string[]`, not `string` — fixed to use `array_contains`
- Seed script `JSON.stringify()` stores arrays as JSON strings — handled in WordNetService with typeof checks
- 8,239 word net relations generated with 0 failures from existing seed data
- 4-card study mode integrates with existing feedback system for unified review scheduling

