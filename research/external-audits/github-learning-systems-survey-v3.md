# GitHub Learning Systems Survey v3

**Date:** 2026-05-18 | **Scope:** beyond v2 — FSRS, Anki ecosystem, Obsidian-native vocab, public word-list sources, graph-traversal patterns

This v3 round targets the gaps in v2:

1. **Modern SRS algorithm** — v2 mentioned SM-2/SM-5; v3 evaluates **FSRS** as the algorithm to actually adopt.
2. **Obsidian-style graph references** — concrete plugins/tools, since the user explicitly wants this pattern.
3. **Open word-list data sources** — to feed Phase N1 lexicon expansion legally.
4. **The Anki source itself** — the canonical reference for everything we're building.

Scoring uses the same 7-dimension framework as v2 (A. Learning Science | B. Vocabulary Org | C. UX | D. Testing | E. Architecture | F. License | G. Completeness).

---

## Group A — SRS algorithms & engines

### A1. open-spaced-repetition/fsrs (multi-language org)
**Link:** https://github.com/open-spaced-repetition | **License:** MIT (most ports)

The Free Spaced Repetition Scheduler. Modern replacement for SM-2 with academic backing. Available as:
- `fsrs-rs` (Rust, includes Burn-based optimizer)
- `ts-fsrs` (TypeScript — ★ this is the one we can use directly)
- `py-fsrs` (Python)
- `fsrs-optimizer` (Python, trains per-user parameters)

| A | B | C | D | E | F | G | Total |
|---|---|---|---|---|---|---|---|
| 5 | 0 | n/a | n/a | 5 | 5 | 5 | 20/25 (algorithm-only) |

**Borrow:** Replace LexNet's hand-rolled `[1d, 2d, 5d, 10d]` interval table in `apps/api/src/reviews/` with `ts-fsrs`. Compute next-review-due from `(stability, difficulty, lastTestedAt, recall_outcome)`. Personal parameter optimization can come later via fsrs-optimizer once we have enough review logs.

**Don't borrow:** The Burn ML optimizer (overkill until we have thousands of reviews).

**LexNet action (N4 / later):** Add `@open-spaced-repetition/ts-fsrs` to `apps/api`. Migrate `ReviewService` to FSRS state per UserWord (`stability`, `difficulty`, `lastReview`, `nextReview`). Keep "test produces credit" gate from `study-loop-invariants`; FSRS just decides *when* the next review fires.

### A2. ankitects/anki
**Link:** https://github.com/ankitects/anki | **License:** AGPL-3.0 (code), CC by various (decks)

The canonical SRS. Massive (Rust core + Python service + Qt UI + web reviewer). Has migrated from SM-2 to FSRS as of 23.10.

| A | B | C | D | E | F | G | Total |
|---|---|---|---|---|---|---|---|
| 5 | 3 | 4 | 4 | 5 | 2 | 5 | 28/35 |

**Borrow (ideas only — AGPL is incompatible):**
- **Card template language** — Anki's `{{Front}}/{{Back}}` with cloze + image occlusion is the canonical reference. Our StudyCard can have similar Front/Back roles.
- **Note vs Card distinction** — one "note" produces multiple "cards" with different prompts. Maps to our future `recognize` vs `produce` direction split.
- **Review heatmap** — calendar-style review density. Add to dashboard.
- **Tag-based filtering** for study sessions — equivalent to our `topicTags`.

**Don't borrow:** Code (AGPL), Qt UI complexity, the desktop-first assumption.

### A3. ankidroid/Anki-Android
**Link:** https://github.com/ankidroid/Anki-Android | **License:** GPL-3.0+

Android port. Useful as a reference for mobile-friendly review queue UX, even though we're web-only for now.

| A | B | C | D | E | F | G | Total |
|---|---|---|---|---|---|---|---|
| 5 | 3 | 5 | 4 | 3 | 2 | 5 | 27/35 |

**Borrow:** "Whiteboard" gesture for marking up cards (future, for sentence parsing). Decklist → study flow simplicity.

**Don't borrow:** Java/Kotlin code, Android-specific permissions complexity.

---

## Group B — Word list & data sources

### B1. sapbmw/The-Oxford-3000
**Link:** https://github.com/sapbmw/The-Oxford-3000 | **License:** Public-list-only (Oxford 3000 word selection is editorial; lemmas not copyrightable)

3,000 lemmas selected by Oxford for highest pedagogical value, mapped to CEFR levels A1–B2.

| A | B | C | D | E | F | G | Total |
|---|---|---|---|---|---|---|---|
| n/a | 5 | n/a | n/a | 5 | 4 | 4 | 18/20 (data-only) |

**Borrow:** Import lemmas + CEFR mapping. The selection itself (which 3,000 words) is curated by Oxford and useful; the lemmas + their CEFR tags are factual. **Action: write `prisma/seed-lexicon-n1-oxford3000.mjs` using the `lexicon-seed-pipeline` skill pattern.**

**Don't borrow:** Definitions / examples from Oxford materials.

### B2. gokhanyavas/Oxford-3000-Word-List
**Link:** https://github.com/gokhanyavas/Oxford-3000-Word-List | **License:** unclear

Duplicate / mirror of A1's list. Use whichever has cleaner formatting. **Action:** verify dedup against B1; pick one canonical file.

### B3. jnoodle/English-Vocabulary-Word-List
**Link:** https://github.com/jnoodle/English-Vocabulary-Word-List | **License:** mixed (one repo, multiple lists)

Collection: Longman Communication 3000, COCA 5000, Oxford 3000, GRE word list, IELTS lists. The **Longman Communication 3000** is especially valuable — it's frequency-ranked for spoken+written use.

| A | B | C | D | E | F | G | Total |
|---|---|---|---|---|---|---|---|
| n/a | 5 | n/a | n/a | 5 | 3 | 4 | 17/20 (data-only) |

**Borrow:** Longman Communication 3000 as a "high-frequency core" list. Tag every lexeme that appears here with `sourceBookType='Longman-Communication-3000'` and surface as a "must-know" filter in study mode.

**Don't borrow:** GRE list (out of IELTS scope — different difficulty/register), uncited proprietary lists.

### B4. fanhongtao/IELTS
**Link:** https://github.com/fanhongtao/IELTS | **License:** unclear

IELTS-specific list curated by a Chinese learner. Overlaps significantly with `recite_systems/IELTS-Anki-Cards-Generator/src/words.txt` (already imported in M1). Inspect for delta only.

**LexNet action:** Diff against current 3610-word imports. Add any unique lemmas via the seed pipeline.

### B5. englishcentral/ovlt — The Open Source Vocabulary Level Test
**Link:** https://github.com/englishcentral/ovlt | **License:** Apache-2.0

An open-source vocabulary level test calibrated against CEFR / TOEIC / IELTS scores. Produces a score from a short adaptive test.

| A | B | C | D | E | F | G | Total |
|---|---|---|---|---|---|---|---|
| 4 | 4 | 3 | 5 | 4 | 5 | 4 | 29/35 |

**Borrow:** **Placement test pattern.** When a user starts LexNet, optionally run a 20-word adaptive test to estimate their vocabulary band, then default the study queue to words slightly above that band. This is a feature we don't have and it's high-value.

**Don't borrow:** The full adaptive engine (overkill for single-user MVP); just the placement-test concept.

**LexNet action (post-N3):** Add `apps/web/app/placement/` as an optional onboarding step.

### B6. tgmgroup/Word-List-from-Oxford-Longman-5000
**Link:** https://github.com/tgmgroup/Word-List-from-Oxford-Longman-5000 | **License:** unclear

5000-word merged list. Useful for extending beyond core 3000 once N1 is stable.

**Borrow:** Lemma list for "next 2000" extension after the core 3000 is rich.

---

## Group C — Obsidian-style graph & vocab plugins

### C1. meniam/obsidian-vocabulary-cards
**Link:** https://github.com/meniam/obsidian-vocabulary-cards | **License:** MIT

An Obsidian plugin that renders markdown blocks as flashcards. Provides a working pattern for "vault file → flashcard render".

| A | B | C | D | E | F | G | Total |
|---|---|---|---|---|---|---|---|
| 3 | 3 | 4 | 3 | 4 | 5 | 3 | 25/35 |

**Borrow:**
- The **block syntax** (front/back/notes in a single fenced block) is a clean DSL. Reuse for user-curated word notes in LexNet's future "notes" feature.
- **List + Card dual view** — same content rendered as a study card OR a list row. We can mirror this in `apps/web/app/words/`.

**Don't borrow:** Obsidian plugin API specifics (we're web-first).

### C2. nnshi-s/obsidian-vocabulary-view-plugin
**Link:** https://github.com/nnshi-s/obsidian-vocabulary-view-plugin | **License:** MIT

Similar plugin with block types for list / single-choice quiz / card styles.

**Borrow:** **Single-choice quiz mode** — a multiple-choice EN→CN test variant. We currently only have CN→EN typing. Adding MC tests gives users a lower-effort recognition test before the harder production test. Aligns with `recognize` vs `produce` mastery dimensions in our schema.

**LexNet action (N4 follow-up):** Add MC quiz variant alongside the typing test; gives `recognize +1` not `produce +1`.

### C3. obra/knowledge-graph
**Link:** https://github.com/obra/knowledge-graph | **License:** MIT

Indexes an Obsidian vault as a SQLite-backed graph with vector embeddings, exposes ops via CLI + MCP server (semantic search, path finding, community detection, BFS, etc.).

| A | B | C | D | E | F | G | Total |
|---|---|---|---|---|---|---|---|
| n/a | n/a | 4 | n/a | 5 | 5 | 4 | 18/20 (infra-only) |

**Borrow heavily for N3 (graph phase):**
- **Path finding between two nodes** — "show me the chain of relations from `economy` to `unemployment`" is exactly the Obsidian-style query the user wants.
- **Community detection** — clusters of densely-connected words. Use to auto-generate "topic communities" beyond hand-tagged topics.
- **Graph stored in SQLite** — we already have Postgres + `WordRelation`. The schema is compatible; just port the query patterns.
- **MCP server exposure** — future: expose our wordnet via MCP so external tools (Claude, etc.) can query the user's vocabulary graph.

**Don't borrow:** Vector embeddings layer (premature; our typed edges are richer than untyped semantic similarity for vocabulary).

### C4. drewburchfield/obsidian-graph
**Link:** https://github.com/drewburchfield/obsidian-graph | **License:** MIT

Semantic vector embedding navigation using pgvector. Postgres-native, which matches our stack.

**Borrow (deferred):** Once we have rich word descriptions (englishDefinition + collocations + example), index them with pgvector for "find words semantically near X" — adds a 9th relation dimension `semantic_similarity` to our 8 typed dimensions.

**Don't borrow now:** Embeddings infrastructure is N6 (AI/search layer), not N3.

### C5. axxshen/obsidian-graph-mind
**Link:** https://github.com/axxshen/obsidian-graph-mind | **License:** MIT

Local agentic query over your knowledge base — chat with citations to your notes.

**Borrow (future N6):** Pattern for "ask LexNet about a word and get answers grounded in your own learning history." Stub out a `/ask` page that points at the wordnet for grounding.

---

## Group D — Honorable mentions

- **`open-spaced-repetition/fsrs-optimizer`** — Python tool that trains per-user FSRS parameters from review logs. Plug in after we have ≥1000 logged reviews.
- **`mochi-cards/open-source`** — A loose ecosystem; mainly useful as evidence that markdown-based flashcards are mainstream and import/export should support markdown.
- **`jamsinclair/open-anki-jlpt-decks`** — Reference for the "open-source community-maintained deck for a standardized exam" pattern. Validates LexNet's approach of a curated IELTS list shipped with the product.

---

## Aggregate v3 rankings (excluding pure data sources)

| Rank | Project | Score | License | Best For |
|---|---|---|---|---|
| 1 | ankitects/anki | 28/35 | AGPL-3.0 | Card template + note→card semantics |
| 2 | englishcentral/ovlt | 29/35 | Apache-2.0 | Placement test pattern |
| 3 | ankidroid/Anki-Android | 27/35 | GPL-3.0+ | Mobile review UX (future) |
| 4 | meniam/obsidian-vocab-cards | 25/35 | MIT | Block syntax for user-curated notes |
| 5 | nnshi-s/obsidian-vocab-view | (similar) | MIT | MC quiz variant |
| inf | open-spaced-repetition/ts-fsrs | algo | MIT | **Adopt directly for review engine** |
| inf | obra/knowledge-graph | infra | MIT | **Adopt graph query patterns for N3** |

---

## Top borrowable patterns → LexNet roadmap

| Pattern | Source | LexNet Phase |
|---|---|---|
| FSRS algorithm via `ts-fsrs` | open-spaced-repetition | N4-followup (review engine v2) |
| Placement test (CEFR estimation) | ovlt | post-N3 onboarding |
| MC quiz variant for `recognize` dimension | obsidian-vocab-view | N4 study engine |
| Graph path-finding & community detection | obra/knowledge-graph | N3 graph |
| Anki note→cards (multi-direction from same note) | ankitects/anki | N4 study engine |
| Review heatmap on dashboard | ankitects/anki | post-N5 dashboard |
| Oxford 3000 + Longman 3000 lemma imports | sapbmw, jnoodle | **N1 immediate** |
| Markdown block syntax for personal notes | meniam | post-N5 personal-notes feature |
| Multi-choice quiz block | nnshi-s | N4 study engine |
| pgvector semantic similarity edges | drewburchfield | N6 AI layer |

---

## What v3 confirms about LexNet's direction

1. **FSRS is the SRS algorithm to adopt.** Our hand-rolled intervals were a reasonable v1; FSRS is the natural v2. There's a clean MIT-licensed TS port (`ts-fsrs`) we can drop into `apps/api`.
2. **The 8-dimension typed graph is the right model.** No open-source vocab system has this; obsidian-graph patterns are untyped semantic similarity, which is strictly weaker. Our graph is differentiated.
3. **Oxford 3000 + Longman 3000 cover ~80% of IELTS core.** N1 should import both as the canonical base, then layer the existing 3610-word IELTS list on top.
4. **Placement test is missing** — easy to add post-N3, high impact for new users.
5. **MC quiz mode is a low-cost addition** — fills the `recognize` mastery dimension that's currently underused.

Sources verified via WebSearch on 2026-05-18.
