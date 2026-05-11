# 06 — Long-Run Shift Log

**Session start:** 2026-05-11

---

## Shift 1: L0 + L1 Bootstrap

**Start:** 2026-05-11

### Actions
- Created 05-longrun-master-plan.md, 06-longrun-shift-log.md, 07-acceptance-grid.md, 08-product-audit.md
- Investigated Fastify `Body cannot be empty` root cause
- Found: `apiClient` unconditionally sets `Content-Type: application/json` for ALL requests
- Found: 7 POST endpoints with no body triggering the error
- Fixed `apiClient` to only set JSON content-type when body exists
- Converted read endpoints from POST to GET:
  - `POST /wordnet/study-pack/:id` → `GET`
  - `POST /wordnet/study-packs` → `GET` (query param `ids`)
  - `POST /readings/:id/study-packs` → `GET`
  - `POST /writings/:id/study-packs` → `GET`
- Updated all frontend API clients to use GET for converted endpoints
- Typecheck passes all 4 workspaces

### Key Findings
- The root cause was systemic: `apiClient` wrapped all requests with JSON header
- Fix was 2-line change in client.ts with big blast radius benefit
- All POST-without-body endpoints were semantically reads — converting to GET is the correct fix

### Status: L1 COMPLETE, L0 IN PROGRESS

---

## Shift 2: L2 Lexicon Expansion

**Start:** L1 complete

### Actions
- Created prisma/seed-lexicon-l2.mjs with 125 high-quality words (phonetics, examples, collocations)
- Created prisma/seed-lexicon-l2b.mjs with 300 rapid-expansion words
- Total lexicon: 1225 → 1733 core words
- With phonetics: 124 (8%), with examples: 124 (8%)

### Status: COMPLETED

---

## Shift 3: L3 Word Net Substantiation

**Start:** L2 complete

### Actions
- Created prisma/build-wordnet-l3.mjs
- Added semantic_function relations (284): increase, decrease, cause/effect, contrast, problem, solution, importance, opinion, change, evidence
- Added register/scene relations (1801): academic, formal, spoken, writing
- Added difficulty/priority relations (970): grouped by CEFR level
- 6 of 8 dimensions now substantive: topic (5220), synonym (2602), register (1801), difficulty (970), word_family (417), semantic_function (284)
- Quality audit sampled 30 words with avg 5.0 outgoing relations
- Missing: collocation, confusable (need curated data)

### Status: COMPLETED

---

## Shift 4: L4 Study Engine Rebuild + L5 Material Loop

**Start:** L3 complete

### Actions
- Rewrote generateStudyPack() to score candidates across all 6 dimensions
- Added scoreRelationForPack(), pickBestCandidate(), candidateToPackWord() helpers
- Each pack role now picks from relevant dimensions with quality scoring
- Added findUnusedStudiedWords() method to WordNetService
- Updated writing analysis to detect and return unused studied words
- Added GET /speakings/:id/study-packs endpoint with unused word detection
- Updated writing detail frontend to show "Words You Could Have Used" section
- Updated StudyPackClient to pass sourceContext='study-pack' in feedback
- Fixed writing analyze to use proper WordNetService method (removed hacky prisma access)

### Status: COMPLETED

---

## Shift 5: L6 Expert Enhancements + L7 Close-out

**Start:** L4+L5 complete

### Actions
- Dashboard already shows daily study plan + system coverage (from previous round)
- Mastery dimensions tracked on UserWord (recognize/produce from feedback)
- Source context tracked on UserWord (study-pack/reading/writing)
- Speaking module now has study pack endpoint + unused word detection
- Full typecheck passes all 4 workspaces
- Updated all planning and audit documents

### Status: COMPLETED

