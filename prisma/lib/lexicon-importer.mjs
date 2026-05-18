// N1 — Unified Lexicon Importer
//
// Single canonical entry point for importing words into the Lexeme table.
// Replaces the ad-hoc loops in seed-lexicon-l2/l2b/j3/j3b/m1/expand scripts.
//
// Key invariants (see .claude/skills/lexicon-seed-pipeline/SKILL.md):
//   - Idempotent: re-running this script must not duplicate or downgrade rows.
//   - Field-fill semantics: only write a field if the existing value is null.
//   - JSON fields are native arrays/objects, NOT JSON.stringify strings.
//     The old seed scripts stringified them; that was a bug — the read code
//     (apps/api/src/relations/word-net.service.ts:jsonStrArr) expects arrays.
//   - Every imported lexeme gets a source attribution in enrichmentData.sources[].
//
// Public API:
//   const imp = new LexiconImporter({ source, defaultSourceBookType?, defaultSceneTag? });
//   imp.add(entry);               // single entry object
//   imp.addMany(entries);         // array of entries
//   imp.addLemmas(['a','b']);     // lemma-only fast path
//   imp.addTuples(tuples, fmt);   // legacy tuple support, see TUPLE_FORMATS
//   const stats = await imp.run(prisma);
//
// Entry shape:
//   {
//     lemma: string,            // required, display form
//     partOfSpeech?: string,    // 'noun' | 'verb' | 'adj' | ...
//     phonetic?: string,        // '/əˈbændən/'
//     chineseGloss?: string,
//     englishDefinition?: string,
//     cefrLevel?: 'A1'|'A2'|'B1'|'B2'|'C1'|'C2',
//     exampleSentence?: string,
//     sourceBookType?: string,  // override default
//     sourceBookLevel?: string, // 'core' | 'advanced' | 'high-frequency'
//     topicTags?: string[],
//     collocationsData?: Array<{phrase: string, gloss?: string}> | string[],
//     confusablesData?: Array<{lemma: string, why?: string}> | string[],
//     usageSceneTags?: string[],
//     rank?: number,
//   }

/** Normalize lemma → canonical lowercase key. */
function normalize(lemma) {
  return String(lemma).toLowerCase().trim();
}

/** Coerce a tag-ish value to a clean string[] (or undefined if empty). */
function coerceStringArray(val) {
  if (val == null) return undefined;
  if (Array.isArray(val)) {
    const cleaned = val.map((v) => String(v).trim()).filter(Boolean);
    return cleaned.length > 0 ? cleaned : undefined;
  }
  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (!trimmed) return undefined;
    // legacy: someone stringified an array
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        return coerceStringArray(parsed);
      } catch {
        return [trimmed];
      }
    }
    return [trimmed];
  }
  return undefined;
}

/** Coerce a structured array (collocations, confusables) to canonical object[] or undefined. */
function coerceStructuredArray(val) {
  if (val == null) return undefined;
  let arr = val;
  if (typeof arr === 'string') {
    try { arr = JSON.parse(arr); } catch { return undefined; }
  }
  if (!Array.isArray(arr)) return undefined;
  const cleaned = arr
    .map((entry) => {
      if (typeof entry === 'string') return { phrase: entry };
      if (entry && typeof entry === 'object') {
        const out = {};
        if (entry.phrase) out.phrase = String(entry.phrase);
        if (entry.lemma) out.lemma = String(entry.lemma);
        if (entry.gloss) out.gloss = String(entry.gloss);
        if (entry.why) out.why = String(entry.why);
        return out.phrase || out.lemma ? out : null;
      }
      return null;
    })
    .filter(Boolean);
  return cleaned.length > 0 ? cleaned : undefined;
}

/** Validate a CEFR level string. */
function validCefr(level) {
  return ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].includes(String(level || '').toUpperCase())
    ? String(level).toUpperCase()
    : undefined;
}

/** Tuple formats supported for legacy seed migration. */
export const TUPLE_FORMATS = {
  // [lemma, gloss, pos, phonetic, cefr, topics[], example, collocations[], scene]
  // matches seed-lexicon-j3.mjs
  J3: ['lemma', 'chineseGloss', 'partOfSpeech', 'phonetic', 'cefrLevel', 'topicTags', 'exampleSentence', 'collocationsData', 'sceneTag'],
  // [lemma, gloss, pos, cefr, topics[], scene]
  // matches seed-lexicon-expand.mjs
  EXPAND: ['lemma', 'chineseGloss', 'partOfSpeech', 'cefrLevel', 'topicTags', 'sceneTag'],
};

function tupleToEntry(tuple, fields) {
  const obj = {};
  for (let i = 0; i < fields.length; i++) {
    const key = fields[i];
    const val = tuple[i];
    if (val === undefined || val === null || val === '') continue;
    if (key === 'sceneTag') {
      obj.usageSceneTags = [val];
    } else {
      obj[key] = val;
    }
  }
  return obj;
}

/**
 * Normalize a raw entry to the canonical Lexeme shape. Drops unknown fields.
 */
function canonicalize(raw) {
  if (!raw || !raw.lemma) return null;
  const lemma = String(raw.lemma).trim();
  if (!lemma) return null;

  const out = {
    lemma,
    normalizedLemma: normalize(lemma),
    language: 'en',
  };

  if (raw.partOfSpeech) out.partOfSpeech = String(raw.partOfSpeech).trim();
  if (raw.phonetic) {
    let p = String(raw.phonetic).trim();
    // be lenient — wrap in slashes if missing
    if (p && !p.startsWith('/')) p = `/${p}/`;
    out.phonetic = p;
  }
  if (raw.chineseGloss) out.chineseGloss = String(raw.chineseGloss).trim();
  if (raw.englishDefinition) out.englishDefinition = String(raw.englishDefinition).trim();
  const cefr = validCefr(raw.cefrLevel);
  if (cefr) out.cefrLevel = cefr;
  if (raw.exampleSentence) out.exampleSentence = String(raw.exampleSentence).trim();
  if (raw.sourceBookType) out.sourceBookType = String(raw.sourceBookType).trim();
  if (raw.sourceBookLevel) out.sourceBookLevel = String(raw.sourceBookLevel).trim();
  if (raw.rank != null) out.rank = Number(raw.rank);

  const topicTags = coerceStringArray(raw.topicTags);
  if (topicTags) out.topicTags = topicTags;
  const usageSceneTags = coerceStringArray(raw.usageSceneTags ?? raw.sceneTag);
  if (usageSceneTags) out.usageSceneTags = usageSceneTags;
  const collocations = coerceStructuredArray(raw.collocationsData ?? raw.collocations);
  if (collocations) out.collocationsData = collocations;
  const confusables = coerceStructuredArray(raw.confusablesData ?? raw.confusables);
  if (confusables) out.confusablesData = confusables;

  return out;
}

/** Compute a minimal patch from existing row + incoming canonical entry. */
function diffPatch(existing, incoming, sourceTag) {
  const patch = {};
  // scalar fields: only fill if existing is null/empty
  for (const f of ['partOfSpeech', 'phonetic', 'chineseGloss', 'englishDefinition', 'cefrLevel', 'exampleSentence']) {
    if (!existing[f] && incoming[f]) patch[f] = incoming[f];
  }
  // sourceBookType: upgrade only (IELTS > CET6 > unknown)
  if (incoming.sourceBookType && existing.sourceBookType !== incoming.sourceBookType) {
    if (!existing.sourceBookType) patch.sourceBookType = incoming.sourceBookType;
    else if (existing.sourceBookType === 'CET6' && incoming.sourceBookType === 'IELTS') {
      patch.sourceBookType = 'IELTS';
    }
  }
  if (!existing.sourceBookLevel && incoming.sourceBookLevel) patch.sourceBookLevel = incoming.sourceBookLevel;
  if (existing.rank == null && incoming.rank != null) patch.rank = incoming.rank;

  // JSON array fields: merge & dedup
  if (incoming.topicTags) {
    const cur = Array.isArray(existing.topicTags) ? existing.topicTags : [];
    const merged = Array.from(new Set([...cur, ...incoming.topicTags]));
    if (merged.length !== cur.length) patch.topicTags = merged;
  }
  if (incoming.usageSceneTags) {
    const cur = Array.isArray(existing.usageSceneTags) ? existing.usageSceneTags : [];
    const merged = Array.from(new Set([...cur, ...incoming.usageSceneTags]));
    if (merged.length !== cur.length) patch.usageSceneTags = merged;
  }
  if (incoming.collocationsData) {
    const cur = Array.isArray(existing.collocationsData) ? existing.collocationsData : [];
    if (cur.length === 0) patch.collocationsData = incoming.collocationsData;
  }
  if (incoming.confusablesData) {
    const cur = Array.isArray(existing.confusablesData) ? existing.confusablesData : [];
    if (cur.length === 0) patch.confusablesData = incoming.confusablesData;
  }

  // isCoreBookWord: upgrade if not yet core
  if (!existing.isCoreBookWord) patch.isCoreBookWord = true;

  // Source attribution in enrichmentData.sources[]
  const enrich = existing.enrichmentData && typeof existing.enrichmentData === 'object'
    ? { ...existing.enrichmentData }
    : {};
  const sources = Array.isArray(enrich.sources) ? enrich.sources : [];
  if (!sources.includes(sourceTag)) {
    enrich.sources = [...sources, sourceTag];
    enrich.lastImportedAt = new Date().toISOString();
    patch.enrichmentData = enrich;
  }

  return patch;
}

export class LexiconImporter {
  constructor(opts = {}) {
    if (!opts.source) throw new Error('LexiconImporter: opts.source is required');
    this.source = String(opts.source);
    this.defaultSourceBookType = opts.defaultSourceBookType || null;
    this.defaultSceneTag = opts.defaultSceneTag || null;
    this.batchLog = opts.batchLog !== false;
    this._entries = [];
  }

  add(entry) {
    if (entry) this._entries.push(entry);
    return this;
  }

  addMany(entries) {
    for (const e of entries || []) this.add(e);
    return this;
  }

  addLemmas(lemmas) {
    for (const l of lemmas || []) {
      if (l && typeof l === 'string') this.add({ lemma: l });
    }
    return this;
  }

  addTuples(tuples, fields) {
    if (!Array.isArray(fields)) throw new Error('addTuples: fields must be an array');
    for (const t of tuples || []) {
      if (Array.isArray(t) && t.length > 0) this.add(tupleToEntry(t, fields));
    }
    return this;
  }

  /** Returns the canonical entries that will be imported (useful for dry-run / tests). */
  preview() {
    return this._entries
      .map((e) => canonicalize({
        ...e,
        sourceBookType: e.sourceBookType ?? this.defaultSourceBookType ?? undefined,
        usageSceneTags: e.usageSceneTags ?? (e.sceneTag ? [e.sceneTag] : (this.defaultSceneTag ? [this.defaultSceneTag] : undefined)),
      }))
      .filter(Boolean);
  }

  /** Dedup entries by normalizedLemma, merging fields so later wins on conflict. */
  _dedup(canonicals) {
    const byKey = new Map();
    for (const c of canonicals) {
      const k = c.normalizedLemma;
      const prev = byKey.get(k);
      if (!prev) {
        byKey.set(k, c);
      } else {
        byKey.set(k, { ...prev, ...c });
      }
    }
    return Array.from(byKey.values());
  }

  async run(prisma) {
    if (!prisma) throw new Error('LexiconImporter.run: prisma client required');
    const canonicals = this._dedup(this.preview());
    if (this.batchLog) {
      console.log(`[${this.source}] processing ${canonicals.length} unique lemmas (from ${this._entries.length} raw entries)`);
    }

    let created = 0, enriched = 0, skipped = 0;
    const errors = [];

    for (let i = 0; i < canonicals.length; i++) {
      const incoming = canonicals[i];
      try {
        const existing = await prisma.lexeme.findUnique({
          where: { normalizedLemma_language: { normalizedLemma: incoming.normalizedLemma, language: 'en' } }
        });
        if (existing) {
          const patch = diffPatch(existing, incoming, this.source);
          if (Object.keys(patch).length > 0) {
            await prisma.lexeme.update({ where: { id: existing.id }, data: patch });
            enriched++;
          } else {
            skipped++;
          }
        } else {
          await prisma.lexeme.create({
            data: {
              ...incoming,
              isCoreBookWord: true,
              enrichmentData: { sources: [this.source], firstImportedAt: new Date().toISOString() },
            },
          });
          created++;
        }
      } catch (e) {
        errors.push({ lemma: incoming.lemma, message: e.message });
        if (errors.length < 5) console.error(`[${this.source}] failed "${incoming.lemma}": ${e.message}`);
      }

      if (this.batchLog && (i + 1) % 500 === 0) {
        console.log(`  ${i + 1}/${canonicals.length} processed (${created} new, ${enriched} enriched, ${skipped} unchanged)`);
      }
    }

    const stats = { source: this.source, total: canonicals.length, created, enriched, skipped, errors };
    if (this.batchLog) {
      console.log(`[${this.source}] done: ${created} created, ${enriched} enriched, ${skipped} unchanged, ${errors.length} errors`);
    }
    return stats;
  }
}

/** Print global lexicon stats. Useful at the end of any seed run. */
export async function printLexiconStats(prisma) {
  const total = await prisma.lexeme.count({ where: { isCoreBookWord: true } });
  const ielts = await prisma.lexeme.count({ where: { isCoreBookWord: true, sourceBookType: 'IELTS' } });
  const cet6 = await prisma.lexeme.count({ where: { isCoreBookWord: true, sourceBookType: 'CET6' } });
  const oxford = await prisma.lexeme.count({ where: { isCoreBookWord: true, sourceBookType: 'Oxford-3000' } });
  const longman = await prisma.lexeme.count({ where: { isCoreBookWord: true, sourceBookType: 'Longman-3000' } });
  const withPhonetic = await prisma.lexeme.count({ where: { isCoreBookWord: true, phonetic: { not: null } } });
  const withGloss = await prisma.lexeme.count({ where: { isCoreBookWord: true, chineseGloss: { not: null } } });
  const withExample = await prisma.lexeme.count({ where: { isCoreBookWord: true, exampleSentence: { not: null } } });
  const withCefr = await prisma.lexeme.count({ where: { isCoreBookWord: true, cefrLevel: { not: null } } });

  const pct = (n) => total > 0 ? Math.round((n / total) * 100) : 0;

  console.log('\n=== Lexicon Stats ===');
  console.log(`Total core words: ${total}`);
  console.log(`  by source: IELTS=${ielts}  CET6=${cet6}  Oxford-3000=${oxford}  Longman-3000=${longman}`);
  console.log(`  with phonetic:  ${withPhonetic} (${pct(withPhonetic)}%)`);
  console.log(`  with gloss:     ${withGloss} (${pct(withGloss)}%)`);
  console.log(`  with example:   ${withExample} (${pct(withExample)}%)`);
  console.log(`  with CEFR:      ${withCefr} (${pct(withCefr)}%)`);
}
