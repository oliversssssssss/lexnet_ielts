# wordsta Audit

**Repo:** https://github.com/surajk95/wordsta
**Stars:** ~16 | **License:** Not explicitly stated (needs verification)
**Status:** Last updated ~1 year ago

## What It Is

A vocabulary practice app for GRE, TOEFL, IELTS test preparation. Flashcard-based learning with pre-built word lists.

## Key Features

1. **Pre-built vocabulary lists** in `/app/lists` — JS files with word data
2. **Flashcard flow** — word on front, definition/example on back
3. **Word book organization** — words grouped by test type (IELTS, GRE, etc.)

## What to Borrow (Architecture & Design)

### Word Book Organization
- Words grouped by test type is exactly what LexNet already does (IELTS Core, CET-6 Core)
- wordsta's simple approach validates our "word books" pattern
- **Action:** Keep our current book system, expand book types with more granular categories (IELTS Writing Task 2, IELTS Academic Reading, etc.)

### Flashcard Flow
- Simple front/back toggle with feedback buttons
- Progress tracking within a session
- **Action:** Our current flashcard flow is similar — the upgrade needed is adding the test phase (see J2)

### JS Word List Format
- Word lists stored as plain JS arrays — easy to read, import, and verify
- Each entry: `{ word, definition, example, synonyms }` (estimated structure)
- **Action:** Could use this format as an import source if license permits; otherwise just use the format pattern

## What NOT to Borrow

- **Code:** License unclear — do not copy any code directly
- **Word lists:** Source/origin of their word lists is unclear — do not import without verifying license
- **UI:** Our design system (Tailwind + paper aesthetic) is already more polished

## Implementation Mapping

| wordsta Feature | LexNet Equivalent | Action |
|---|---|---|
| Word lists in JS files | prisma/seed-*.mjs | Continue expanding with open-license word sources |
| Flashcard front/back | StudyClient flashcard | Add test phase post-learning |
| Session progress bar | Already implemented | Keep |
| Word book grouping | listBooks() endpoint | Already implemented |

## Verdict

wordsta is a simple, focused vocabulary app. Its main value to us is **validation** — our word book + flashcard architecture is the right approach. The key gap is the testing phase (J2) which wordsta doesn't have either — this is where we can differentiate.
