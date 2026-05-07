# 04 — MVP Release Checklist

## Completed

- [ ] Words CRUD (create/list/detail/update/delete)
- [ ] Words AI enrich via real provider
- [ ] Readings upload (image/PDF)
- [ ] Readings text extraction
- [ ] Readings word matching
- [ ] Readings report page
- [ ] Writings text input
- [ ] Writings AI analysis
- [ ] Writings report page
- [ ] Speakings prompt/transcript input
- [ ] Speakings AI scoring
- [ ] Speakings report page
- [ ] Review task generation (rule-driven)
- [ ] Review page with interactions
- [ ] Dashboard overview on `/`
- [ ] AI provider abstraction layer
- [ ] Graceful fallback when no LLM key
- [ ] `.env.example` complete
- [ ] README up to date
- [ ] Runbook complete
- [ ] Full typecheck passes
- [ ] API build passes
- [ ] Web build passes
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
