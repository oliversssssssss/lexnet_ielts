---
name: lexicon-seed-pipeline
description: How to write LexNet IELTS Prisma lexicon seed scripts that import word lists (txt/json/csv) into canonical Lexeme records. Use this skill whenever the task involves expanding the system lexicon, adding new word books (IELTS / CET6 / AWL / GSL), backfilling missing Lexeme fields, deduping across sources, or writing a new `prisma/seed-lexicon-*.mjs` script. Trigger even when the user just says "add more words", "import a word list", "expand the dictionary", "load these words", or references any file under `recite_systems/` or open word-list resources.
---

# Lexicon seed pipeline

LexNet IELTS stores system vocabulary in the `Lexeme` table (`prisma/schema.prisma`). Seed scripts live under `prisma/seed-lexicon-*.mjs` and must be **idempotent** — running them twice is safe, and they upgrade existing records instead of duplicating them.

## Mental model

Every seed script does the same thing:

1. Read a source file → produce `RawEntry[]`.
2. Normalize each entry → produce `CanonicalLexeme[]`.
3. For each canonical entry: `findUnique` on `(normalizedLemma, language)` → upsert.
4. Print a one-line summary: `created`, `skipped`, `enriched`.

Anything else (graph edges, user state) belongs in a different script.

## The canonical lexeme

```ts
{
  lemma: string,              // display form, e.g. "abandon"
  normalizedLemma: string,    // lemma.toLowerCase().trim()
  language: 'en',
  partOfSpeech?: string,      // 'noun' | 'verb' | 'adj' | ...
  phonetic?: string,          // '/əˈbændən/'
  chineseGloss?: string,      // '放弃；遗弃'
  englishDefinition?: string,
  cefrLevel?: string,         // 'A1'..'C2'
  exampleSentence?: string,
  sourceBookType?: string,    // 'IELTS' | 'CET6' | 'AWL' | 'GSL'
  sourceBookLevel?: string,
  topicTags?: Json,           // string[]
  collocationsData?: Json,    // { phrase, gloss? }[]
  confusablesData?: Json,     // { lemma, why? }[]
  usageSceneTags?: Json,      // string[]
  isCoreBookWord?: boolean,
  rank?: number,
}
```

**JSON fields are JSON, not strings.** Pass arrays/objects directly — Prisma serializes them. Do not `JSON.stringify` before insert.

## Idempotency rules

1. Always look up by `where: { normalizedLemma_language: { normalizedLemma, language: 'en' } }`. Never insert blind.
2. If the row exists, **only fill missing fields**, never overwrite user-curated values. Use `existing.phonetic ?? incoming.phonetic` patterns.
3. `isCoreBookWord` and `sourceBookType` may be upgraded (e.g. CET6→IELTS) but never downgraded.
4. Treat `enrichmentData` as opaque — seed scripts must not touch it.

## Script skeleton

Copy from `prisma/seed-lexicon-m1.mjs` for the file-reading variant or `seed-lexicon-j3.mjs` for inline-data variant. The shared shape:

```js
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

const ENTRIES = [
  { lemma: 'abandon', partOfSpeech: 'verb', chineseGloss: '放弃', cefrLevel: 'B2', sourceBookType: 'IELTS' },
  // ...
];

async function run() {
  let created = 0, skipped = 0, enriched = 0;
  for (const e of ENTRIES) {
    const normalizedLemma = e.lemma.toLowerCase().trim();
    const existing = await prisma.lexeme.findUnique({
      where: { normalizedLemma_language: { normalizedLemma, language: 'en' } }
    });
    if (existing) {
      const patch = {};
      if (!existing.phonetic && e.phonetic) patch.phonetic = e.phonetic;
      if (!existing.chineseGloss && e.chineseGloss) patch.chineseGloss = e.chineseGloss;
      // ... only fill missing
      if (!existing.isCoreBookWord) patch.isCoreBookWord = true;
      if (!existing.sourceBookType && e.sourceBookType) patch.sourceBookType = e.sourceBookType;
      if (Object.keys(patch).length > 0) {
        await prisma.lexeme.update({ where: { id: existing.id }, data: patch });
        enriched++;
      } else {
        skipped++;
      }
    } else {
      await prisma.lexeme.create({
        data: { ...e, normalizedLemma, language: 'en', isCoreBookWord: true }
      });
      created++;
    }
  }
  console.log(`[seed] ${created} created, ${enriched} enriched, ${skipped} unchanged`);
}

run().finally(() => prisma.$disconnect());
```

## Running

Seed scripts are run via `node prisma/seed-lexicon-XX.mjs` (not via `prisma db seed`). Document the run command in `docs/claude-worklogs/03-runbook.md`. Do NOT register them in `package.json`'s `prisma.seed` — that slot is reserved for `seed.mjs` (the mock user).

## License & attribution

- Plain word lists are not copyrightable. Importing a list of lemmas from any source is OK.
- Definitions, examples, phonetics from copyrighted sources are NOT importable. Use DeepSeek enrichment to generate fresh content for those fields.
- Add a comment block at the top of each script attributing the source list and noting "lemmas only; metadata generated independently".

## Naming convention

`seed-lexicon-<phase>[<batch>].mjs` — e.g. `seed-lexicon-m1.mjs`, `seed-lexicon-j3b.mjs`. The phase tag should match a shift in `docs/claude-worklogs/06-longrun-shift-log.md` so the worklog and the script line up.
