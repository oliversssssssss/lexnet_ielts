# 04 — MVP Release Checklist

## Completed

- [x] Words CRUD (create/list/detail/update/delete)
- [x] Words AI enrich via real provider
- [x] Speed mode word intake (batch input, auto-enrich)
- [x] System lexicon baseline imported (IELTS + CET6 core words)
- [x] Study mode with flashcards and feedback
- [ ] Readings upload (image/PDF) — MVP limitation: text pasting only
- [ ] Readings text extraction — MVP limitation: no OCR/PDF parsing
- [x] Readings word matching against system lexicon baseline
- [x] Readings dual-layer analysis (system lexicon + user state)
- [x] Readings report page with 4 word groups
- [x] Writings text input
- [x] Writings AI analysis with IELTS 4-band scoring (TR, CC, LR, GRA)
- [x] Writings report page with band score cards
- [x] Speakings prompt/transcript input
- [x] Speakings AI scoring
- [x] Speakings report page
- [x] Review task generation (rule-driven)
- [x] Review page with interactions
- [x] Dashboard overview on `/`
- [x] AI provider abstraction layer
- [x] DeepSeek V4 as default provider
- [x] Graceful fallback when no LLM key
- [x] `.env.example` complete
- [x] README up to date
- [x] Runbook complete
- [x] Full typecheck passes
- [x] API build passes
- [x] Web build passes
- [x] Git history clean with meaningful commits
- [x] Branch pushed to GitHub

## Pre-Release Manual Verification

- [ ] Fresh clone installs and runs per runbook
- [ ] PostgreSQL starts via `npm run db:up`
- [ ] Words smoke test passes
- [ ] Speed mode word intake works
- [ ] Study mode flashcard flow works
- [ ] Readings report shows 4-group analysis
- [ ] Writings analysis shows IELTS band scores
- [ ] Speakings report flow works
- [ ] Review page shows tasks
- [ ] Dashboard shows stats
- [ ] AI features work with valid LLM key (DeepSeek V4)
- [ ] AI features degrade gracefully without key
- [ ] System lexicon baseline words queryable

## P0 Product Restructuring Acceptance

- [x] System-level lexicon baseline imported
- [x] Speed word intake mode usable
- [x] Memorization/study mode usable
- [x] Reading report identifies system baseline words
- [x] Writing report supports IELTS 4-band scoring
- [x] Default DeepSeek V4 provider configured
- [x] Graceful fallback without API key still works
