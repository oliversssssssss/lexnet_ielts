# 07 — Acceptance Grid

**Last updated:** 2026-05-18 (N1–N3 round)

## Study

| Item | Status | Notes |
|---|---|---|
| Single card mode opens | ✓ PASS | |
| 4-card pack mode opens | ✓ PASS | |
| Study pack generation | ✓ PASS | |
| Feedback submits correctly | ✓ PASS | |
| No backend errors on open | ✓ PASS | L1 + J1 fix applied |
| Pack fallback on failure | NEEDS VERIFY | |
| CN→EN test phase after learning | ✓ PASS | J2 implemented |
| Wrong answers → back for review | ✓ PASS | J2: familiarity -1 on test fail |
| Test results in session summary | ✓ PASS | J2: results shown in complete screen |
| Rich word cards (J4) | ✓ PASS | Collocations, confusables, topic tags, scene tags |
| Foldable card sections (N2) | ✓ PASS | Example, collocations, confusables, tags are <details open> blocks |

## Words

| Item | Status | Notes |
|---|---|---|
| Word list loads | ✓ PASS | |
| Speed mode batch input | ✓ PASS | |
| Single word create | ✓ PASS | |
| Word detail page | ✓ PASS | |
| AI enrich | NEEDS KEY | Works with API key. N2: now fills phonetic/chineseGloss/englishDefinition/cefrLevel/topicTags into structured columns |

## Lexicon

| Item | Status | Notes |
|---|---|---|
| System baseline seeded | ✓ PASS | 3610+ lemmas (after M1 + N1 Oxford-3000 starter) |
| Unified importer | ✓ PASS | N1: `prisma/lib/lexicon-importer.mjs` — idempotent, dedup, field-fill |
| Source attribution | ✓ PASS | N1: enrichmentData.sources[] records every import path |
| IELTS core words | ✓ PASS | 3610 (target 3000 exceeded — quality now the bottleneck, not count) |
| Oxford 3000 starter | ✓ PASS | N1: ~190 A-words with CEFR + phonetic + gloss |
| CET6 core words | IN PROGRESS | ~270, need expansion |
| Phonetic field filled | PARTIAL | Run `prisma/enrich-lexicon-n2.mjs` to fill via DeepSeek |
| Example sentences | PARTIAL | Same — N2 worker fills missing examples |
| Collocations data | PARTIAL | Some legacy rows stored as JSON-stringify strings — run `prisma/fix-lexicon-json-strings.mjs` |
| Legacy JSON-string columns | NEEDS RUN | Migration script created (`fix-lexicon-json-strings.mjs`); awaits DB run |

## WordNet / Graph (N3)

| Item | Status | Notes |
|---|---|---|
| Topic relations | ✓ PASS | 5,220 relations |
| Synonym relations | ✓ PASS | 2,602 relations |
| Word family relations | ✓ PASS | 417 relations |
| Semantic function relations | ✓ PASS | 284 relations |
| Register/scene relations | ✓ PASS | 1801 relations |
| Difficulty/priority relations | ✓ PASS | 970 relations |
| Quality audit completed | ✓ PASS | 30 samples, avg 5.0 relations |
| Graph page `/graph` | ✓ PASS | N3: lemma search → center → 8-dimension neighbor view |
| Lemma search endpoint | ✓ PASS | N3: GET /wordnet/search?q= |
| Graph stats endpoint | ✓ PASS | N3: GET /wordnet/stats (node + per-dim edge counts) |
| Dimension filter chips | ✓ PASS | N3: toggle each of 8 dims on/off |
| Click-to-recenter | ✓ PASS | N3: any neighbor becomes new center, no reload |
| One-click study pack from graph | ✓ PASS | N3: "Generate study pack" link from center card |

## Readings

| Item | Status | Notes |
|---|---|---|
| Create/read/update/delete | ✓ PASS | |
| Word matching | ✓ PASS | Dual-layer |
| 4-group analysis report | ✓ PASS | |
| Study pack generation | ✓ PASS | L1 fix applied |
| Quality pack selection | NEEDS IMPROVE | Uses first-N approach |

## Writings

| Item | Status | Notes |
|---|---|---|
| Create/read/update/delete | ✓ PASS | |
| AI analysis (IELTS bands) | NEEDS KEY | Works with key |
| Study pack generation | ✓ PASS | L1 fix applied |
| Unused studied words | ✓ PASS | Shown in writing detail |
| Substitution suggestions | PARTIAL | Via study pack generation |

## Speakings

| Item | Status | Notes |
|---|---|---|
| Create/read/update/delete | ✓ PASS | |
| AI scoring | NEEDS KEY | Works with key |
| Study pack generation | ✓ PASS | GET /speakings/:id/study-packs |
| Vocabulary usage rate | PARTIAL | Unused studied words detected |

## Review

| Item | Status | Notes |
|---|---|---|
| Task list loads | ✓ PASS | |
| Task completion works | ✓ PASS | |
| Priority ordering correct | ✓ PASS | |

## Dashboard

| Item | Status | Notes |
|---|---|---|
| Stats load | ✓ PASS | |
| Familiarity breakdown | ✓ PASS | |
| Daily study plan | ✓ PASS | |
| System coverage bar | ✓ PASS | |
| Learning console depth | NEEDS IMPROVE | More integration needed |

## AI Provider

| Item | Status | Notes |
|---|---|---|
| DeepSeek V4 default | ✓ PASS | |
| Graceful fallback | ✓ PASS | |
| Writing analysis prompt | ✓ PASS | IELTS 4-band |
| Enrich word prompt | ✓ PASS | |
