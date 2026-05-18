# 05 — Long-Run Master Plan (6–8 Hour Session)

**Created:** 2026-05-11 | **Branch:** `feature/usable-mvp`

## Current Problem Inventory

| # | Problem | Severity | Phase |
|---|---|---|---|
| 1 | Fastify `Body cannot be empty` errors on POST endpoints without body | P0-CRITICAL | L1 |
| 2 | apiClient always sets `Content-Type: application/json` even without body | P0-CRITICAL | L1 |
| 3 | Lexicon only ~1479 words, target is ~3000 | P0 | L2 |
| 4 | Many lexeme fields empty (phonetic, exampleSentence, collocations) | P0 | L2 |
| 5 | Word net has 8 dimension definitions but only 3 substantiated (topic, synonym, word_family) | P1 | L3 |
| 6 | Study pack quality degraded by weak relation data | P1 | L3/L4 |
| 7 | 4-card study mode works but pack logic is basic | P1 | L4 |
| 8 | Reading/writing study packs use first-N-words approach, not quality selection | P1 | L5 |
| 9 | Speaking module has no study pack integration | P2 | L5 |
| 10 | Dashboard is functional but not a true learning console | P2 | L6 |
| 11 | No phrase/chunk learning support | P2 | L6 |
| 12 | Mastery dimensions tracked but not surfaced in UI | P2 | L6 |
| 13 | Word list expansion mechanism is script-based, not user-facing | P2 | L2 |
| 14 | GitHub unreachable — 3 local commits pending push | P1 | All |

## Phase Plan

### L0: Planning & Audit Baseline (NOW)
- Create 05, 06, 07, 08 docs
- Audit current product state from 4 perspectives
- Establish acceptance criteria for all phases
- **Status: IN PROGRESS**

### L1: Stability Hotfix (NEXT, highest priority)
- Fix apiClient Content-Type header bug ✓ (DONE)
- Convert read endpoints from POST to GET ✓ (DONE)
- Verify all POST endpoints without body get `json: {}` or are converted to GET
- Smoke test: /study, 4-card mode, reading/writing study packs
- **Target: 30 min**

### L2: Lexicon Expansion
- Add ~1000+ more IELTS words from open sources
- Fill missing fields (phonetic, exampleSentence, collocations) for core words
- Strengthen import mechanism
- **Target: 60-90 min**

### L3: Word Net Substantiation
- Add semantic_function relations
- Add register/scene relations
- Add difficulty/priority relations
- Quality audit: sample 30 words, check relation relevance
- Fix obviously wrong relations
- **Target: 60 min**

### L4: Study Engine Rebuild
- Improve study pack generation quality
- Better fallback rules (no random pairing)
- Add pack completion tracking
- Surface mastery dimensions in study UI
- **Target: 60-90 min**

### L5: Material-to-Learning Loop
- Reading: quality study pack selection, one-click add
- Writing: unused studied words, substitution suggestions
- Speaking: basic study pack from transcript vocabulary
- **Target: 60 min**

### L6: IELTS Expert Enhancements
- Phrase/chunk support foundation
- Dashboard → true learning console
- Source tracking surfaced in UI
- Error/mistake word collection
- **Target: 60 min**

### L7: Close-out
- Full typecheck + build
- Update all docs
- Commit + push attempt
- Final audit
- **Target: 30 min**

## Dependencies

```
L0 (docs) ──> L1 (stability) ──> L2 (lexicon) ──> L3 (wordnet) ──> L4 (study engine) ──> L5 (loop) ──> L6 (enhance) ──> L7 (close)
```

L0 and L1 can overlap (docs being written while fixing bugs).

## Risk & Fallback

| Risk | Fallback |
|---|---|
| GitHub network down entire session | Keep all commits local, push when possible |
| AI enrich not available (no API key) | Use seed data, mark AI-dependent fields |
| Word list copyright concerns | Use only AWL, GSL, public CET-6 syllabus |
| TypeScript errors from rapid changes | Fix at each phase boundary before continuing |

## Priority Classification

- **P0**: Blocks core learning path, must fix immediately
- **P1**: Significantly improves experience, do this phase
- **P2**: Nice to have, do if time permits

## Success Criteria for Entire Session

1. `/study` opens and works without backend errors
2. 4-card pack mode is stable and usable
3. Lexicon is closer to 3000 words with better field completion
4. Word net has 5+ substantiated dimensions
5. Study pack generation produces noticeably better packs
6. Reading and writing generate actionable study packs
7. Dashboard shows daily plan and learning progress
8. All typechecks and builds pass
9. All docs updated
10. Commits saved (pushed if network allows)

---

## N-track addendum (2026-05-18)

This round goes beyond the L/M tracks toward a **graph-driven** vocabulary system.
See `06-longrun-shift-log.md` shifts 18–22.

### Status snapshot

| Phase | Goal | Status |
|---|---|---|
| N0 | Round-3 research + project-local skills | ✓ Done |
| N1 | Unified lexicon acquisition & fusion engine | ✓ Done |
| N2 | Word enrich pipeline → structured columns + foldable cards | ✓ Done |
| N3 | Obsidian-style vocabulary graph page | ✓ Done |
| N4 | Learning engine refactor (FSRS algorithm, MC quiz, etc.) | Planned |
| N5 | 4-card pack continued optimisation | Planned |
| N6 | LLM / search / plugin registry layer | Planned |
| N7 | Reading / writing / speaking loop closure | Planned |
| N8 | Full UX audit & polish | Planned |

### What N4 looks like

The single biggest win remaining is replacing the hand-rolled review interval
table with `@open-spaced-repetition/ts-fsrs` (MIT, drop-in). Plus add a
multiple-choice quiz variant (per N3-survey/obsidian-vocab-view) so the
`recognize` mastery dimension has a fast path that doesn't require typing.

### What N6 looks like

A `LLMProviderRegistry` + `SearchProviderRegistry` abstraction so future
features (TTS, OCR, web-augmented enrichment, alternate LLMs) plug in via
config rather than code changes. The current `LlmProviderService` is already
provider-agnostic for OpenAI-compatible endpoints; this just generalises it.
