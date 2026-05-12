# GitHub Learning Systems Survey v2

**Date:** 2026-05-13 | **Scope:** Broader than v1, includes CLI tools, typing-based systems, desktop apps

## Scoring Framework (0–5 per dimension)

A. Learning Science | B. Vocabulary Organization | C. Study UX | D. Testing Quality | E. Architecture | F. Data/License | G. Completeness

---

## Top 10 Systems (Newly Discovered)

### 1. Qwerty Learner (GPL-3.0, TypeScript/React, ~8k stars)
**Link:** https://github.com/Kaiyiwing/qwerty-learner
- **A:5** — Dictation/spelling active recall, wrong=must re-enter entirely, muscle memory
- **B:4** — CET-4/6, GRE, TOEFL, IELTS, GMAT dictionaries, programmer API dicts
- **C:4** — Typing interaction is inherently efficient, VSCode extension
- **D:4** — Dictation mode = production test, self-test mode, speed/accuracy tracking
- **E:3** — React-based, GPL license limits direct code reuse, but interaction pattern transferable
- **F:3** — GPL-3.0, word lists from public exam syllabi
- **G:4** — Mature, maintained, large community
- **Total: 27/35**

### 2. TypeWords (GPL-3.0, Vue/Nuxt, ~8.1k stars)
**Link:** https://github.com/zyronon/TypeWords
- **A:5** — Memory curves, smart mode auto-schedules reviews, 4 active recall modes
- **B:4** — Phonetics, pronunciations, example sentences, synonyms, etymology
- **C:4** — Follow-along/Dictation/Self-test/Spelling modes, clean web UI
- **D:5** — Best-in-class: wrong words tracked for review, multiple test modes
- **E:3** — Vue stack different from ours, GPL license
- **F:3** — GPL-3.0
- **G:4** — Docker deployment, active community, productized
- **Total: 28/35**

### 3. Spell (ISC, JS CLI)
**Link:** https://github.com/rolandnsharp/spell (npm: `@rolandnsharp/spell`)
- **A:5** — Full SRS forgetting curve (1d→3d→7d→16d...→180d), massed practice drilling
- **B:2** — Individual words only, no relations
- **C:3** — CLI-only, efficient for power users
- **D:5** — Must type correctly N times in a row to advance, definition-only mode
- **E:5** — ISC license is permissive (equivalent to MIT), simple algorithm, easy to port
- **F:5** — ISC license, clean code
- **G:3** — Does one thing well, not a full app
- **Total: 28/35**

### 4. Engram (Desktop, Electron/TypeScript/SQLite)
**Link:** https://github.com/BaiYingNing/Engram
- **A:4** — Spaced review scheduling, 3-level feedback (unknown/vague/known), batch mixing
- **B:3** — CET-6 vocabulary built in, flat organization
- **C:4** — Statistics dashboard, calendar view, batch study mode
- **D:2** — Passive feedback only, no active production test
- **E:3** — Electron desktop, SQLite local storage pattern transferable
- **F:2** — No explicit license
- **G:3** — Functional but niche (Chinese CET-6 focus)
- **Total: 21/35**

### 5. MEMOGEN (MIT, HTML/CSS/JS PWA)
**Link:** https://github.com/umitkacar/memogen-ielts-flashcards
- **A:2** — SRS in roadmap, not yet implemented
- **B:4** — IELTS Band 4-5/6-7/8-9 levels, 3D card design, AI imagery
- **C:3** — PWA offline, 3D animations (may be too heavy)
- **D:1** — No test mechanism yet
- **E:4** — MIT license, simple stack, PWA approach
- **F:5** — MIT license
- **G:2** — Early stage (30 words, growing to 1000+)
- **Total: 21/35**

### 6. ReadNLearn (MIT, TypeScript/React 19/Tauri)
**Link:** https://github.com/neverho0d/readnlearn
- **A:5** — SM-2, cloze deletions, AI-graded sessions
- **B:4** — Contextual learning from reading, CEFR A1–C2
- **C:3** — Reading-first interaction, Tauri desktop
- **D:4** — Cloze deletion = active recall, AI grading
- **E:3** — React-based, MIT license, reading→flashcard pipeline is key pattern
- **F:5** — MIT license
- **G:3** — Functional, niche reading focus
- **Total: 27/35**

### 7. Acquizition (MIT, Python)
**Link:** https://github.com/sergiovieri/acquizition
- **A:4** — SRS scheduling, GUI + CLI
- **B:2** — Generic flashcard, not vocabulary-specific
- **C:3** — GUI + CLI dual mode
- **D:2** — Standard flashcard self-rating
- **E:3** — Python, MIT license, SRS algorithm reference
- **F:5** — MIT license
- **G:3** — Functional desktop app
- **Total: 22/35**

### 8. Crablit (MIT, Rust CLI)
**Link:** https://github.com/JeromeSchmied/crablit
- **A:4** — Spaced repetition, verb-learning mode
- **B:2** — CSV/TSV decks, term;definition format
- **C:2** — Terminal-only, very fast (20M cards in 4s)
- **D:3** — Written answers required (active recall)
- **E:4** — MIT license, simple deck format
- **F:5** — MIT license
- **G:2** — Minimal feature set
- **Total: 22/35**

### 9. LearnWords2 (MIT, JS library)
**Link:** https://github.com/hhzl/LearnWords2
- **A:4** — Leitner system, localStorage-based
- **B:2** — Generic question/answer format
- **C:2** — Library, not an app
- **D:2** — Correct/incorrect grading
- **E:4** — MIT license, embeddable library
- **F:5** — MIT license
- **G:2** — Library component only
- **Total: 21/35**

### 10. carddown (MIT, Rust CLI)
**Link:** https://github.com/martintrojer/carddown
- **A:5** — SM-2 + SM-5 + Simple8 algorithms, bidirectional active recall
- **B:2** — Markdown/text-based, no vocabulary specifics
- **C:2** — Terminal interactive review
- **D:4** — Random reverse prompts, tag filtering
- **E:3** — MIT license, multiple SRS algorithms reference
- **F:5** — MIT license
- **G:2** — CLI tool, not full app
- **Total: 23/35**

---

## Aggregate Rankings (Top 5)

| Rank | Project | Score | License | Best For |
|---|---|---|---|---|
| 1 | **Spell** | 28/35 | ISC | SRS algorithm, typing test, massed practice |
| 2 | **TypeWords** | 28/35 | GPL-3.0 | Multi-mode testing, memory curves, web UX |
| 3 | **Qwerty Learner** | 27/35 | GPL-3.0 | Typing-based active recall, dictation mode |
| 4 | **ReadNLearn** | 27/35 | MIT | SM-2 + reading→flashcard pipeline |
| 5 | **carddown** | 23/35 | MIT | Multi-algorithm SRS reference |

---

## Top Borrowable Patterns → LexNet

| Pattern | Source | LexNet Action |
|---|---|---|
| Massed practice (type correct N times to advance) | Spell | Add "consecutive correct" requirement to test phase |
| Smart mode auto-scheduling reviews | TypeWords | Enhance review engine with test-aware intervals (done in J5) |
| Dictation mode (hear definition, type word) | Qwerty Learner | Replace simple CN→EN with audio dictation option |
| Wrong = re-enter entirely | Qwerty Learner | Already done (wrong answers → back to learning) |
| 4 active recall modes | TypeWords | Future: add follow-along, dictation, self-test modes |
| Cloze deletion from reading text | ReadNLearn | Generate study cards from reading passages with gaps |
| Multi-SRS algorithm support | carddown | Reference for upgrading from simple intervals to SM-2 |
| Statistics dashboard with calendar | Engram | Add study calendar to dashboard |
| Leitner box localStorage implementation | LearnWords2 | Lightweight offline review queue for PWA future |
| CSV/TSV deck import format | Crablit | Word list import/export endpoint |
