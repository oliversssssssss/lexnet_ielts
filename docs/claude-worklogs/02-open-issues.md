# 02 — Open Issues

## Blockers

| # | Issue | Impact | Status |
|---|---|---|---|
| 1 | `gh` CLI not installed | Cannot create GitHub PRs via CLI | Will use `git push` directly |
| 2 | No real LLM API key available | AI features need graceful fallback | Provider abstraction handles this; DeepSeek V4 ready when key is set |
| 3 | Docker unavailable on this machine | Cannot run PostgreSQL for local dev | Migrations created; need Docker for local DB |
| 4 | GitHub connection reset (2026-05-11) | Cannot push R2 commits | Commits saved locally; will push when network recovers |

## Word List Expansion

| # | Item | Status |
|---|---|---|
| 1 | IELTS core words (~925 imported) | Need to expand to ~3000 target |
| 2 | CET6 core words (~300 imported) | Need to expand to full syllabus |
| 3 | Word list import mechanism | JSON-based seed script ready; extensible format |
| 4 | Open-license data sources | AWL + GSL used; more sources to integrate |

## Risks

| # | Risk | Mitigation |
|---|---|---|
| 1 | Word list copyright concerns | Used only publicly available, open-license word lists; import mechanism supports user-provided data |
| 2 | Large scope may leave rough edges | Prioritize working flows over polished UX |
| 3 | No tests | P1 — test framework setup needed |

## Resolved

- ~~No real LLM API key~~ — LLM provider gracefully degrades
- ~~Missing modules~~ — All 6 modules + study mode implemented
- ~~No dashboard~~ — Dashboard with real stats on `/`
- ~~No AI analysis endpoints~~ — Writings analyze + Speakings score endpoints added
- ~~Writing analysis uses wrong prompt~~ — Now uses proper IELTS 4-band scoring rubric
- ~~Reading analysis only matches user words~~ — Now uses dual-layer (system lexicon + user state)
- ~~No word study mode~~ — Flashcard study with spaced repetition feedback
- ~~Complex word input~~ — Speed mode with batch input + advanced mode preserved
- ~~No system word baseline~~ — 1225 IELTS/CET6 core words imported

## Future Considerations

- Real authentication (currently hardcoded mock owner)
- Redis/BullMQ worker activation for async AI jobs
- Tests (no framework configured yet)
- Multi-user support
- Audio recording for speakings
- Image/PDF OCR for readings
- Word list expansion to ~3000 IELTS + full CET6
