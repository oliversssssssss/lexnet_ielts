# Local Recite Systems — Overview & Scoring Framework

**Date:** 2026-05-13 | **Source:** `recite_systems/`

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
