# 08 — Product Audit

**Last updated:** 2026-05-18 (N1–N3 round)

---

## Round 3 deltas — what changed since the last audit

### Wins this round
- **Lexicon import is now one canonical path** (`prisma/lib/lexicon-importer.mjs`)
  instead of N copy-pasted seed loops. New sources can land in a few hours.
- **Enrich now writes structured columns**, not just the JSON blob. Phonetic,
  chineseGloss, englishDefinition, cefrLevel, exampleSentence all populate from
  the same DeepSeek call — so study cards immediately get richer the moment a
  word is enriched.
- **Foldable study cards** — sections collapse on demand; the noisy "everything
  shown at once" complaint from the previous audit is addressed.
- **Graph page** — the Obsidian-style view the user explicitly asked for is now
  reachable from the nav. Click search → see 8-dimension neighbors → click any
  to recenter → one-click study.
- **Source attribution** baked into every Lexeme via `enrichmentData.sources[]`,
  so we can answer "where did this word come from" months later.

### What's still rough (carry-over to N4–N8)
- **Review intervals are still hand-rolled.** `ts-fsrs` is the right upgrade.
- **The graph view is list-based, not visual.** A real force-directed layout is
  N6+ work (need a library; cytoscape.js or react-force-graph are candidates).
- **Multiple choice quiz mode is missing.** All testing is typed CN→EN; that's
  good for `produce` but slow for `recognize`. MC variant unlocks faster
  recognition tests (per N3 survey, nnshi-s/obsidian-vocabulary-view).
- **Placement test is missing.** ovlt provides a model — 20 words adaptive,
  estimates CEFR band, sets study defaults.
- **Legacy JSON-string columns** in older lexemes are still
  `JSON.stringify`'d. Fix script exists but awaits a DB run.

---

Four-perspective audit of the current LexNet IELTS product.

---

## 1. Product Manager Perspective

### What Works
- Core module coverage is strong: words, study, readings, writings, speakings, review, dashboard
- Speed mode word input is the right direction — low friction
- Study pack concept bridges vocabulary learning with reading/writing context
- System lexicon baseline gives the product a "curriculum" feel

### What's Broken / Not Smooth
- Study page has no clear "start learning" flow for first-time users
- Reading → study pack → learning loop requires too many clicks
- Writing report shows band scores but doesn't clearly tell user "here's what to practice"
- No onboarding or guidance — user must figure out the workflow
- Dashboard shows stats but doesn't drive behavior

### Recommendations
1. Reduce the number of clicks from "read an article" to "study its vocabulary"
2. Make the dashboard the true starting point — show today's plan prominently
3. Add a simple "Quick Study" button that picks the best next action
4. Merge word input + study start into a single flow

---

## 2. IELTS Learner Perspective

### What's Good
- Having a built-in word list removes the "what should I learn" problem
- 4-card mode shows related words — this is how real vocabulary acquisition works
- Being able to paste a reading passage and extract vocabulary is genuinely useful
- IELTS band scoring for writing is exactly what test-takers need

### What's Frustrating
- Word cards show phonetic only sometimes — inconsistent quality
- Example sentences missing for many words — can't see word in context
- Chinese gloss is the only reliable field — everything else is hit or miss
- No spaced repetition dashboard showing "these 20 words need review today"
- Can't filter study by "words I've seen in readings but haven't learned"
- No pronunciation audio

### Recommendations
1. Fill phonetic + example sentence for ALL core words (highest impact on study experience)
2. Add a "Today's Must-Study" list prominently on dashboard
3. Let users filter study words by source (from reading X, from writing Y)
4. Add TTS placeholder or web speech API for pronunciation
5. Show "words you encountered this week" as a separate study list

---

## 3. System Architect Perspective

### What's Solid
- Lexeme / UserWord separation is correct: word belongs to system, state belongs to user
- WordRelation model is flexible enough for multi-dimensional relations
- Study pack generation is a service, not baked into UI — reusable
- Prisma schema is clean and extensible

### What's Concerning
- JSON fields on Lexeme (collocationsData, confusablesData, topicTags) are stored as strings in some cases — inconsistent
- WordNetService has duplicate relation-building logic (in service AND in build-wordnet.mjs script)
- StudiesService duplicates review interval logic from ReviewService
- No caching layer — every study pack generation re-queries relations
- apiClient fix was surgical but reveals pattern: many endpoints were designed as POST when they should be GET

### Recommendations
1. Normalize JSON field storage (use Prisma JSON properly, not JSON.stringify)
2. Extract shared review interval logic into a shared utility
3. Add a lightweight cache for study pack generation
4. Audit all endpoints for REST semantics — POST for mutations, GET for reads
5. Consider adding a `LexemeService.batchEnrich()` for filling missing fields

---

## 4. Frontend/Backend Engineer Perspective

### What's Solid
- Component structure is clean and modular
- API client abstraction is good (after the L1 fix)
- React Query caching strategy is reasonable
- Tailwind design tokens create consistent visual language
- TypeScript strict mode prevents runtime surprises

### What's Problematic
- StudyPackClient loads packs synchronously from inside a useEffect-like pattern — can cause render cascades
- Reading detail page has too many sections stacked — needs tabs or accordion
- Writing detail page is very long — hard to find specific information
- No error boundaries on any page — a single API failure can take down a whole section
- Loading states are inconsistent across pages (some have skeletons, some have spinners, some have nothing)

### Recommendations
1. Add React error boundaries at page and section level
2. Use tabs in reading/writing detail pages for: overview, analysis, study packs
3. Add consistent loading skeletons
4. Consider lazy-loading study packs instead of blocking render
5. Add retry buttons on failed API calls
