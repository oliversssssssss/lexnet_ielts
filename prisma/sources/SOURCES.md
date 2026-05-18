# Lexicon Sources

This directory holds **source word lists** that feed the `prisma/seed-lexicon-*.mjs` scripts via `prisma/lib/lexicon-importer.mjs` (the N1 unified importer).

## Tracked sources

| Source | File(s) | License (data) | What we import | What we DON'T import |
|---|---|---|---|---|
| **IELTS-Anki-Cards-Generator** | `recite_systems/IELTS-Anki-Cards-Generator/src/words.txt` (3,610 lemmas) | Code: AGPL-3.0. Word list: lemmas are factual / not copyrightable. | Lemmas only, tagged `sourceBookType='IELTS'`. | Cambridge Dictionary HTML / definitions. We generate our own metadata via DeepSeek. |
| **Oxford 3000** | `oxford-3000.json` (this dir) | The selection of 3,000 lemmas is Oxford's editorial pick; the lemmas themselves are facts. We attribute Oxford as the curator. | Lemmas + their commonly-cited CEFR mapping (A1–B2). | Oxford definitions / example sentences / dictionary entries — generate our own. |
| **Longman Communication 3000** | `longman-communication-3000.json` (drop here) | Selection is Longman's editorial pick (frequency-based across spoken+written). Lemmas factual. | Lemmas + frequency rank. Used as a "high-frequency core" filter. | Longman definitions / dictionary entries. |
| **AWL (Academic Word List)** | `awl.json` (drop here) | Sublist categorization by Coxhead (2000). Lemmas factual. | Lemmas + sublist number → maps to `sourceBookLevel`. | Coxhead's article text. |
| **CET6 public syllabus** | inline in `seed-lexicon-l2.mjs`, `seed-lexicon-l2b.mjs` | Government-published exam vocabulary. | Lemmas + topic categorization. | Official mock exam material. |
| **In-repo curated** | inline in `seed-lexicon-j3.mjs`, `seed-lexicon-j3b.mjs` | Original work by LexNet curator. | Everything — phonetic, gloss, example, collocations. | n/a |

## Source-file format

Files in this directory should be JSON (preferred) or plain-text lemma list.

### JSON entry format

```json
[
  { "lemma": "abandon", "cefrLevel": "B2", "partOfSpeech": "verb", "rank": 1245 },
  { "lemma": "ability", "cefrLevel": "A2", "partOfSpeech": "noun" }
]
```

Any field defined in `LexiconImporter` (see top of `prisma/lib/lexicon-importer.mjs`) can be set per entry.

### Lemma-only `.txt` format

One lemma per line. Use `LexiconImporter.addLemmas(readLines(file))`.

## License gates

- **Always-OK to import**: lemmas as a list of strings.
- **Need verification**: any definitions, example sentences, IPA transcriptions sourced from a specific dictionary publisher. Generate fresh via DeepSeek instead.
- **Never copy**: paginated dictionary content, exam mock papers, IELTS Cambridge-branded test books.

## Adding a new source

1. Drop the source file in this directory.
2. Add a row to the table above (file path, license, what we import/don't import).
3. Create `prisma/seed-lexicon-<phase>-<source>.mjs` following `seed-lexicon-n1.mjs`.
4. Document the run in `docs/claude-worklogs/06-longrun-shift-log.md`.
