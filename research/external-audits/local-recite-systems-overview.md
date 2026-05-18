# Local Recite Systems — Overview & Scoring Framework

**Date:** 2026-05-13 (R2) / 2026-05-18 (R3 source-code update) | **Source:** `recite_systems/`

## R3 update — source-code-derived findings

The R2 audits below were primarily README-based. An R3 pass reviewed actual source files
(`recite_systems/IELTS-Anki-Cards-Generator/src/*.js` and
`recite_systems/LangHelper/LangHelper/main.py` plus the ChatGPT/ Tauri subdirectory).
Source-code review *confirmed* every R2 conclusion and added the following:

- **IELTS-Anki / `main-worker.js` line 7:** `DEFAULT_WORKER_NUM = 8` — concrete concurrency target.
  When LexNet writes its `enrich-worker` (see `.claude/skills/enrich-worker/SKILL.md`), default to
  parallel-4 (DeepSeek free tier is ~half Cambridge HTML's permissiveness).
- **IELTS-Anki / `html2notes.js` lines 78–90:** Anki note `BATCH_SIZE = 100`. Same logic applies
  to our DB upserts — already aligned with the seed-pipeline pattern.
- **IELTS-Anki / `html2notes.js` lines 63–77:** It extracts CEFR tags (e.g. "A1", "B2") from
  Cambridge HTML via the CSS selector `.def-info.ddef-info span[class*='epp-xref dxref']`. We
  cannot scrape this directly (AGPL + ToS), but the *idea* of harvesting CEFR per-sense (not just
  per-lemma) is novel and worth requesting from our LLM enrichment prompt.
- **LangHelper / `main.py` lines 30–43:** Multi-accent voice catalog
  (English/Indian/Irish/Scottish/American/Canadian/Australian/NorthernIrish/NewZealand/Welsh/SouthAfrican)
  — explicit list to seed our future TTS provider registry.
- **LangHelper / `main.py` line 13:** `subprocess_number = 3` — concurrency hint for any STT/TTS
  worker pool we add later.
- **LangHelper / ChatGPT directory:** Tauri + Vite + React + SCSS. Stack diverges from ours
  (we're Next.js); only the *prompt design* in the README transfers, not the code.

These additions do not change the R2 scoring; they refine implementation details for borrows
already planned in R2.

---

## Scoring Framework (0–5 per dimension)

### A. Learning Science Effectiveness
Active recall, spaced repetition, mastery gating, wrong-answer recycling, test-driven mastery.

### B. Vocabulary Organization Quality
Word book organization, topic grouping, collocations/word-family/confusables, multi-dimensional relations, output-oriented design.

### C. Study Interaction Efficiency
Smooth workflow, minimal page switches, low cognitive load, clear feedback, natural rhythm.

### D. Testing Mechanism Quality
CN→EN / EN→CN, spelling tests, error feedback, relearning mechanism, "pass = master" gating.

### E. Architectural Transferability
How easily concepts map to: Next.js + NestJS + Prisma + single-user + existing LexNet study flow.

### F. Data & License Safety
License clarity, data source transparency, safe to reuse data vs. ideas only.

### G. Product Completeness & Sustainability
Design loop closure, long-term maintainability, not a toy/demo.

---

## Aggregate Scores

| System | A (Science) | B (Vocab) | C (UX) | D (Test) | E (Transfer) | F (License) | G (Complete) | Total |
|---|---|---|---|---|---|---|---|---|
| IELTS-Anki-Cards-Generator | 3 | 4 | 2 | 2 | 4 | 3 | 3 | 21/35 |
| LangHelper | 3 | 2 | 3 | 4 | 3 | 5 | 3 | 23/35 |
| wordsta (prev audit) | 2 | 3 | 3 | 1 | 3 | 1 | 2 | 15/35 |

---

## Top 10 Borrowable Ideas (Across All Systems)

1. **Cambridge Dictionary scraping pipeline** (IELTS-Anki) → model for batch word enrichment
2. **Anki APKG export format** (IELTS-Anki) → future export feature for LexNet
3. **Speaker/accent variety for TTS** (LangHelper) → future pronunciation with Web Speech API
4. **Dual assessment API fallback** (LangHelper) → apply to AI provider (DeepSeek + fallback)
5. **IELTS speaking test simulation prompt** (LangHelper) → enhance our speaking scoring
6. **Per-word HTML dictionary data** (IELTS-Anki) → rich word detail cards
7. **Worker-thread parallel fetching** (IELTS-Anki) → batch AI enrich jobs
8. **Session state management via HTTP server** (LangHelper) → review session state
9. **Words.txt simple format** (IELTS-Anki) → import/export format for word lists
10. **Bilingual dictionary as data source** (IELTS-Anki) → verified source for Chinese gloss
