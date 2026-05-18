// N1 — Lexicon Acquisition & Fusion (round 1)
//
// First seed script to use the unified LexiconImporter from prisma/lib/.
// Imports the Oxford 3000 "A-words" starter batch (~190 lemmas, CEFR-tagged),
// then imports the IELTS-Anki word list (3610 lemmas, lemma-only) as a
// belt-and-suspenders pass so any IELTS lemma still missing the IELTS source
// tag picks it up.
//
// Run: node prisma/seed-lexicon-n1.mjs

import { PrismaClient } from '@prisma/client';
import { readFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { LexiconImporter, printLexiconStats } from './lib/lexicon-importer.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const prisma = new PrismaClient();

async function importOxford3000Starter() {
  const path = join(__dirname, 'sources', 'oxford-3000-starter.json');
  if (!existsSync(path)) {
    console.log(`[Oxford-3000] source file not found at ${path}, skipping`);
    return;
  }
  const entries = JSON.parse(readFileSync(path, 'utf-8'));
  const imp = new LexiconImporter({
    source: 'Oxford-3000',
    defaultSourceBookType: 'Oxford-3000',
    defaultSceneTag: 'general',
  });
  imp.addMany(entries);
  return imp.run(prisma);
}

async function importIeltsAnkiList() {
  const path = join(__dirname, '..', 'recite_systems', 'IELTS-Anki-Cards-Generator', 'src', 'words.txt');
  if (!existsSync(path)) {
    console.log(`[IELTS-Anki] source file not found at ${path}, skipping`);
    return;
  }
  const lemmas = readFileSync(path, 'utf-8')
    .split('\n')
    .map((l) => l.trim())
    .filter((w) => w.length > 0 && w.length < 50 && /^[a-zA-Z][a-zA-Z\s-]*$/.test(w))
    .map((w) => w.toLowerCase());
  const unique = Array.from(new Set(lemmas));
  console.log(`[IELTS-Anki] read ${lemmas.length} lemmas, ${unique.length} unique`);
  const imp = new LexiconImporter({
    source: 'IELTS-Anki-Cards-Generator/words.txt',
    defaultSourceBookType: 'IELTS',
  });
  imp.addLemmas(unique);
  return imp.run(prisma);
}

async function main() {
  console.log('=== N1 — Lexicon Acquisition & Fusion ===\n');

  const oxford = await importOxford3000Starter();
  console.log();
  const ielts = await importIeltsAnkiList();
  console.log();

  await printLexiconStats(prisma);

  const totalCreated = (oxford?.created || 0) + (ielts?.created || 0);
  const totalEnriched = (oxford?.enriched || 0) + (ielts?.enriched || 0);
  console.log(`\n[N1] grand totals: ${totalCreated} created, ${totalEnriched} enriched`);
  console.log('[N1] complete.');
}

main()
  .catch((e) => { console.error(e); process.exitCode = 1; })
  .finally(() => prisma.$disconnect());
