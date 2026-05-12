# Recite System 1: IELTS-Anki-Cards-Generator

**Repo:** https://github.com/Quasimurdock/IELTS-Anki-Cards-Generator
**License:** AGPL-3.0 | **Stars:** unknown | **Language:** Node.js
**Architecture:** CLI tool — fetches Cambridge Dictionary HTML → converts to Anki notes/APKG

---

## Dimension Scores

### A. Learning Science Effectiveness — 3/5
**Supports:** Active recall (Anki flashcard format), spaced repetition (via Anki's built-in SRS)
**Missing:** No mastery gating, no wrong-answer recycling beyond Anki defaults, no test-driven mastery
**Notes:** Relies entirely on Anki for the learning loop. The card generation itself doesn't encode any learning science — it's a data pipeline.

### B. Vocabulary Organization Quality — 4/5
**Supports:** Word lists organized by test type (IELTS), Cambridge Dictionary data (definitions, POS, phonetics, examples, CEFR levels), bilingual format
**Missing:** No topic grouping, no collocation/confusable relations, no multi-dimensional word net
**Notes:** The dictionary data quality is excellent — Cambridge is the gold standard. But organization is flat (alphabetical list only).

### C. Study Interaction Efficiency — 2/5
**Supports:** Anki's proven flashcard UI
**Missing:** No custom study UI, CLI-only workflow, requires Anki installation
**Notes:** UX is entirely delegated to Anki. The generator is not a study app — it's a content creation tool.

### D. Testing Mechanism Quality — 2/5
**Supports:** Anki's self-grading (Again/Hard/Good/Easy)
**Missing:** No active recall typing test, no CN→EN production test, no spelling verification
**Notes:** Anki's grading is passive self-assessment, not active production testing.

### E. Architectural Transferability — 4/5
**Highly transferable concepts:**
1. **Dictionary scraping pipeline** → model for LexNet batch AI enrich with real dictionary data
2. **Worker-thread parallelism** → apply to batch word processing jobs
3. **Words.txt simple format** → import/export mechanism
4. **Anki APKG export** → future LexNet export feature
5. **HTML→structured data (cheerio)** → if we ever need to parse external dictionary sources

### F. Data & License Safety — 3/5
- **AGPL-3.0**: Strong copyleft — cannot use code directly in our MIT-style project
- **Data source:** Cambridge Dictionary (publicly accessible, scraped for non-commercial use)
- **Word list source:** GitHub repo `Quasimurdock/IELTS` — unclear license, requires verification
- **Verdict:** Can borrow architecture patterns and pipeline design. Cannot copy code. Word list source needs license check before importing.

### G. Product Completeness & Sustainability — 3/5
- Functional but narrow scope — does one thing well
- Last updated 2023, appears maintained but not actively developed
- Depends on Cambridge Dictionary HTML structure (brittle to changes)

---

## Specific Borrowings → LexNet

| IELTS-Anki Feature | LexNet Action | Priority |
|---|---|---|
| Cambridge dict data fields | Our Lexeme model already has these fields. Use as reference for completeness check | M1 |
| Worker-thread batch fetching | `BullMQ` queue already declared. Use for batch AI enrich jobs | M1 |
| Words.txt format | Create JSON-based word list import/export endpoint | M2 |
| Anki note card template | Our StudyCard already richer. Good reference for "minimum viable card" | M2 |
| Bilingual dictionary source | Already using Chinese gloss. Add English definition field more consistently | M1 |

## What NOT to Borrow
- **AGPL code** — license incompatible with our project
- **Web scraping approach** — we use AI enrich instead, more sustainable
- **Anki dependency** — we're building standalone, not Anki plugin
- **Flat word organization** — our word net is already superior
