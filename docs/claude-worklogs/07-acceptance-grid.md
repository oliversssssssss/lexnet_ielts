# 07 — Acceptance Grid

**Last updated:** 2026-05-12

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

## Words

| Item | Status | Notes |
|---|---|---|
| Word list loads | ✓ PASS | |
| Speed mode batch input | ✓ PASS | |
| Single word create | ✓ PASS | |
| Word detail page | ✓ PASS | |
| AI enrich | NEEDS KEY | Works with API key |

## Lexicon

| Item | Status | Notes |
|---|---|---|
| System baseline seeded | ✓ PASS | ~2258 words (after J3 seed) |
| IELTS core words | IN PROGRESS | ~2000+, target 3000 |
| CET6 core words | IN PROGRESS | ~270, need expansion |
| Phonetic field filled | PARTIAL | ~350+ have phonetics (J3 added ~175) |
| Example sentences | PARTIAL | ~350+ have examples (J3 added ~175) |
| Collocations data | PARTIAL | ~175 high-quality words have collocations |

## WordNet

| Item | Status | Notes |
|---|---|---|
| Topic relations | ✓ PASS | 5,220 relations |
| Synonym relations | ✓ PASS | 2,602 relations |
| Word family relations | ✓ PASS | 417 relations |
| Semantic function relations | ✓ PASS | 284 relations |
| Register/scene relations | ✓ PASS | 1801 relations |
| Difficulty/priority relations | ✓ PASS | 970 relations |
| Quality audit completed | ✓ PASS | 30 samples, avg 5.0 relations |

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
