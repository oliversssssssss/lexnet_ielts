// N1 utility — Fix legacy JSON-stringified columns
//
// Earlier seed scripts (seed-lexicon-l2.mjs, etc.) wrote topicTags / collocationsData
// / confusablesData / usageSceneTags as JSON.stringify(arr) instead of native arrays.
// The read code in apps/api/src/relations/word-net.service.ts (jsonStrArr) expects
// arrays and returns [] for stringified data — so those columns are effectively
// invisible to study-pack generation.
//
// This one-shot migration script:
//   1. Scans every Lexeme row.
//   2. For each of the 4 JSON columns: if the stored value is a JSON-encoded string
//      that parses to an array, replace it with the parsed array.
//   3. Reports counts: fixed / already-ok / un-parseable.
//
// Idempotent: re-running after a fix is a no-op.
//
// Run: node prisma/fix-lexicon-json-strings.mjs

import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

const JSON_COLUMNS = ['topicTags', 'collocationsData', 'confusablesData', 'usageSceneTags'];

function tryFix(val) {
  // already a proper array
  if (Array.isArray(val)) return { ok: true, value: val, changed: false };
  // legacy: stringified JSON
  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (!trimmed) return { ok: true, value: null, changed: true };
    if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) return { ok: true, value: parsed, changed: true };
      } catch { /* fall through */ }
    }
    // single tag stored as bare string — wrap in array
    return { ok: true, value: [trimmed], changed: true };
  }
  if (val === null || val === undefined) return { ok: true, value: null, changed: false };
  return { ok: false, value: val, changed: false };
}

async function main() {
  console.log('=== fix-lexicon-json-strings ===\n');

  const total = await prisma.lexeme.count();
  console.log(`Scanning ${total} lexemes…\n`);

  const stats = { scanned: 0, updated: 0, perCol: {} };
  for (const col of JSON_COLUMNS) stats.perCol[col] = { fixed: 0, ok: 0, bad: 0 };

  const BATCH = 200;
  let cursor = null;
  while (true) {
    const rows = await prisma.lexeme.findMany({
      take: BATCH,
      orderBy: { id: 'asc' },
      ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
      select: { id: true, topicTags: true, collocationsData: true, confusablesData: true, usageSceneTags: true },
    });
    if (rows.length === 0) break;
    for (const row of rows) {
      stats.scanned++;
      const patch = {};
      for (const col of JSON_COLUMNS) {
        const result = tryFix(row[col]);
        if (!result.ok) { stats.perCol[col].bad++; continue; }
        if (result.changed) {
          patch[col] = result.value;
          stats.perCol[col].fixed++;
        } else {
          stats.perCol[col].ok++;
        }
      }
      if (Object.keys(patch).length > 0) {
        await prisma.lexeme.update({ where: { id: row.id }, data: patch });
        stats.updated++;
      }
    }
    cursor = rows[rows.length - 1].id;
    if (stats.scanned % 1000 === 0) console.log(`  scanned ${stats.scanned} / ${total}…`);
  }

  console.log(`\nScanned ${stats.scanned}, updated ${stats.updated}`);
  for (const col of JSON_COLUMNS) {
    const s = stats.perCol[col];
    console.log(`  ${col}: fixed=${s.fixed} ok=${s.ok} bad=${s.bad}`);
  }
}

main()
  .catch((e) => { console.error(e); process.exitCode = 1; })
  .finally(() => prisma.$disconnect());
