# 02 — Open Issues

## Blockers

| # | Issue | Impact | Status |
|---|---|---|---|
| 1 | `gh` CLI not installed | Cannot create GitHub PRs/repos via CLI | Will use `git push` directly |
| 2 | No real LLM API key available | AI features need graceful fallback | Provider abstraction implemented with clear error states |
| 3 | Docker unavailable on this machine | Cannot run PostgreSQL for local dev | Migration files created; need to verify on machine with Docker |

## Risks

| # | Risk | Mitigation |
|---|---|---|
| 1 | Docker not available for PostgreSQL | Document alternative local PostgreSQL setup |
| 2 | Image/PDF text extraction without external service | Implement minimal strategy; flag as MVP limitation |
| 3 | Large scope may leave rough edges | Prioritize working flows over polished UX |

## Resolved

- ~~No real LLM API key~~ — LLM provider gracefully degrades with clear error message
- ~~Missing modules~~ — Readings, Writings, Speakings, Review all implemented
- ~~No dashboard~~ — Dashboard with real stats on `/`
- ~~No AI analysis endpoints~~ — Writings analyze + Speakings score endpoints added

## Future Considerations

- Real authentication (currently hardcoded mock owner)
- Redis/BullMQ worker activation for async AI jobs
- Tests (no framework configured yet)
- Multi-user support
- Audio recording for speakings
