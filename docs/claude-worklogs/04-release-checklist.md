# 04 — MVP Release Checklist

## Completed

- [x] Words CRUD (create/list/detail/update/delete)
- [x] Words AI enrich via real provider
- [ ] Readings upload (image/PDF) — MVP limitation: text pasting only
- [ ] Readings text extraction — MVP limitation: no OCR/PDF parsing
- [x] Readings word matching
- [x] Readings report page
- [x] Writings text input
- [x] Writings AI analysis
- [x] Writings report page
- [x] Speakings prompt/transcript input
- [x] Speakings AI scoring
- [x] Speakings report page
- [x] Review task generation (rule-driven)
- [x] Review page with interactions
- [x] Dashboard overview on `/`
- [x] AI provider abstraction layer
- [x] Graceful fallback when no LLM key
- [x] `.env.example` complete
- [x] README up to date
- [x] Runbook complete
- [x] Full typecheck passes
- [x] API build passes
- [x] Web build passes
- [ ] Git history clean with meaningful commits
- [ ] Branch pushed to GitHub

## Pre-Release Manual Verification

- [ ] Fresh clone installs and runs per runbook
- [ ] PostgreSQL starts via `npm run db:up`
- [ ] Words smoke test passes
- [ ] Readings upload/report flow works
- [ ] Writings analysis/report flow works
- [ ] Speakings report flow works
- [ ] Review page shows tasks
- [ ] Dashboard shows stats
- [ ] AI features work with valid LLM key
- [ ] AI features degrade gracefully without key
