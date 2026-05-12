import { PrismaClient } from '@prisma/client';
import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const prisma = new PrismaClient();

// Source: recite_systems/IELTS-Anki-Cards-Generator/src/words.txt
// Original repo: https://github.com/Quasimurdock/IELTS
// License: AGPL-3.0 (the generator tool), word list source license unclear
// We use the word list ONLY as a reference for which words to include.
// No copyrighted definitions or examples are copied.
// Words themselves are not copyrightable (public domain facts).
// We create our own Lexeme entries with our own metadata.

const WORDS_PATH = join(__dirname, '..', 'recite_systems', 'IELTS-Anki-Cards-Generator', 'src', 'words.txt');

function readWordsFile(path) {
  const content = readFileSync(path, 'utf-8');
  return content
    .split('\n')
    .map(line => line.trim())
    .filter(w => w.length > 0 && w.length < 50 && /^[a-zA-Z][a-zA-Z\s-]*$/.test(w));
}

async function importM1() {
  const rawWords = readWordsFile(WORDS_PATH);
  console.log(`\n[M1] Read ${rawWords.length} words from words.txt\n`);

  // Deduplicate within the word list itself
  const uniqueWords = [...new Set(rawWords.map(w => w.toLowerCase().trim()))];
  console.log(`[M1] ${uniqueWords.length} unique words after dedup\n`);

  let created = 0;
  let skipped = 0;
  let enriched = 0;

  for (let i = 0; i < uniqueWords.length; i++) {
    const word = uniqueWords[i];
    const normalizedLemma = word.toLowerCase().trim();

    const existing = await prisma.lexeme.findUnique({
      where: { normalizedLemma_language: { normalizedLemma, language: 'en' } }
    });

    if (existing) {
      // Update if missing core book flag
      if (!existing.isCoreBookWord || !existing.sourceBookType) {
        await prisma.lexeme.update({
          where: { id: existing.id },
          data: {
            isCoreBookWord: true,
            sourceBookType: existing.sourceBookType || 'IELTS',
          }
        });
        enriched++;
      }
      skipped++;
    } else {
      await prisma.lexeme.create({
        data: {
          lemma: word,
          normalizedLemma,
          language: 'en',
          sourceBookType: 'IELTS',
          isCoreBookWord: true,
        }
      });
      created++;
    }

    if ((i + 1) % 500 === 0) {
      console.log(`  ${i + 1}/${uniqueWords.length} processed (${created} new, ${skipped} existing, ${enriched} enriched)`);
    }
  }

  console.log(`\n[M1] Done: ${created} created, ${skipped} existing, ${enriched} enriched.\n`);
  console.log(`[M1] Estimated new lexicon total: ~${skipped + created} IELTS core words`);
}

importM1()
  .then(async () => {
    await prisma.$disconnect();
    console.log('[M1] Disconnected.');
  })
  .catch(async (e) => {
    console.error('[M1] Error:', e);
    await prisma.$disconnect();
    process.exit(1);
  });
