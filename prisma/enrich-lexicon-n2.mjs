// N2 — Batch enrichment worker
//
// Walks Lexeme rows that are missing one or more core fields (phonetic,
// chineseGloss, englishDefinition, exampleSentence, cefrLevel) and fills them
// by calling the configured OpenAI-compatible LLM directly. Mirrors the
// API's AiController.enrichWord logic but runs as a one-shot script so it can
// process thousands of words overnight without keeping the Nest service hot.
//
// Idempotent: only fills null/empty fields, never overwrites curated data.
//
// Env (loaded from .env):
//   LLM_BASE_URL=https://api.deepseek.com/v1
//   LLM_API_KEY=sk-...
//   LLM_MODEL=deepseek-chat
//
// Usage:
//   node prisma/enrich-lexicon-n2.mjs                 # default: 50 words
//   node prisma/enrich-lexicon-n2.mjs --limit 500
//   node prisma/enrich-lexicon-n2.mjs --limit 20 --dry-run
//   node prisma/enrich-lexicon-n2.mjs --filter cet6   # only sourceBookType=CET6
//
// See .claude/skills/enrich-worker/SKILL.md for design rationale.

import { PrismaClient } from '@prisma/client';
import { readFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const prisma = new PrismaClient();

function parseArgs(argv) {
  const out = { limit: 50, dryRun: false, filter: null, concurrency: 4 };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--limit') out.limit = parseInt(argv[++i], 10) || 50;
    else if (a === '--dry-run') out.dryRun = true;
    else if (a === '--filter') out.filter = argv[++i];
    else if (a === '--concurrency') out.concurrency = parseInt(argv[++i], 10) || 4;
  }
  return out;
}

function loadEnv() {
  // Cheap .env loader — avoid pulling in dotenv since other scripts don't use it.
  const envPath = join(__dirname, '..', '.env');
  if (!existsSync(envPath)) return;
  const content = readFileSync(envPath, 'utf-8');
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq < 0) continue;
    const k = trimmed.slice(0, eq).trim();
    let v = trimmed.slice(eq + 1).trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
      v = v.slice(1, -1);
    }
    if (!process.env[k]) process.env[k] = v;
  }
}

const SYSTEM_PROMPT = `You enrich a single English lexeme for IELTS self-study.

Rules:
- return JSON only, no prose, no markdown fences
- include every required field; empty string or empty array if you can't fill it
- phonetic: IPA wrapped in slashes, e.g. "/əˈbændən/"
- chineseGloss: simplified Chinese, semicolon-separated for multiple senses
- englishDefinition: one sentence, ≤25 words, learner-friendly
- cefrLevel: one of A1 A2 B1 B2 C1 C2
- collocations: 3-5 high-value phrases (strings)
- confusables: 0-3 lemmas (strings), only include words actually easy to confuse
- topicTags: 1-3 IELTS topics (education, environment, technology, health, etc.)
- usageScenes: 1-2 of academic, formal, spoken, writing, technical, casual
- exampleSentence: single IELTS-level sentence using the lemma naturally`;

const REQUIRED_FIELDS = [
  'phonetic', 'chineseGloss', 'englishDefinition', 'cefrLevel',
  'exampleSentence', 'topicTags', 'usageScenes', 'collocations', 'confusables'
];

function buildUserPrompt(lexeme) {
  const lines = [
    `Target lemma: ${lexeme.lemma}`,
    `Part of speech hint: ${lexeme.partOfSpeech || 'unknown'}`,
    `CEFR hint: ${lexeme.cefrLevel || 'unknown'}`,
    `Existing chineseGloss: ${lexeme.chineseGloss || 'none'}`,
    '',
    'Return a JSON object with keys: phonetic, chineseGloss, englishDefinition, cefrLevel, exampleSentence, topicTags, usageScenes, collocations, confusables.'
  ];
  return lines.join('\n');
}

async function callLlm({ baseUrl, apiKey, model, system, user }) {
  const res = await fetch(`${baseUrl.replace(/\/+$/, '')}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user }
      ],
      response_format: { type: 'json_object' },
      temperature: 0.3,
      max_tokens: 1024,
    }),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`LLM HTTP ${res.status}: ${text.slice(0, 200)}`);
  }
  const json = await res.json();
  const content = json?.choices?.[0]?.message?.content;
  if (!content) throw new Error('LLM returned empty content');
  return JSON.parse(content);
}

function normalizeEnriched(raw, lemma) {
  const out = { lemma };
  if (typeof raw.phonetic === 'string') {
    let p = raw.phonetic.trim();
    if (p && !p.startsWith('/')) p = `/${p.replace(/^\/+|\/+$/g, '')}/`;
    if (p) out.phonetic = p;
  }
  if (typeof raw.chineseGloss === 'string' && raw.chineseGloss.trim()) {
    out.chineseGloss = raw.chineseGloss.trim();
  }
  if (typeof raw.englishDefinition === 'string' && raw.englishDefinition.trim()) {
    out.englishDefinition = raw.englishDefinition.trim();
  }
  if (typeof raw.cefrLevel === 'string') {
    const lvl = raw.cefrLevel.trim().toUpperCase();
    if (/^[ABC][12]$/.test(lvl)) out.cefrLevel = lvl;
  }
  if (typeof raw.exampleSentence === 'string' && raw.exampleSentence.trim()) {
    out.exampleSentence = raw.exampleSentence.trim();
  }
  if (Array.isArray(raw.topicTags)) {
    const tags = raw.topicTags.map((t) => String(t).trim()).filter(Boolean);
    if (tags.length > 0) out.topicTags = tags;
  }
  if (Array.isArray(raw.usageScenes)) {
    const tags = raw.usageScenes.map((t) => String(t).trim()).filter(Boolean);
    if (tags.length > 0) out.usageScenes = tags;
  }
  if (Array.isArray(raw.collocations)) {
    const colls = raw.collocations.map((c) => String(c).trim()).filter(Boolean);
    if (colls.length > 0) out.collocations = colls.map((phrase) => ({ phrase }));
  }
  if (Array.isArray(raw.confusables)) {
    const confs = raw.confusables.map((c) => String(c).trim()).filter(Boolean);
    if (confs.length > 0) out.confusables = confs.map((lemma) => ({ lemma }));
  }
  return out;
}

function diffPatch(existing, enriched) {
  const patch = {};
  if (!existing.phonetic && enriched.phonetic) patch.phonetic = enriched.phonetic;
  if (!existing.chineseGloss && enriched.chineseGloss) patch.chineseGloss = enriched.chineseGloss;
  if (!existing.englishDefinition && enriched.englishDefinition) patch.englishDefinition = enriched.englishDefinition;
  if (!existing.cefrLevel && enriched.cefrLevel) patch.cefrLevel = enriched.cefrLevel;
  if (!existing.exampleSentence && enriched.exampleSentence) patch.exampleSentence = enriched.exampleSentence;

  if (enriched.topicTags) {
    const cur = Array.isArray(existing.topicTags) ? existing.topicTags : [];
    const merged = Array.from(new Set([...cur, ...enriched.topicTags]));
    if (merged.length !== cur.length) patch.topicTags = merged;
  }
  if (enriched.usageScenes) {
    const cur = Array.isArray(existing.usageSceneTags) ? existing.usageSceneTags : [];
    const merged = Array.from(new Set([...cur, ...enriched.usageScenes]));
    if (merged.length !== cur.length) patch.usageSceneTags = merged;
  }
  if (enriched.collocations) {
    const cur = Array.isArray(existing.collocationsData) ? existing.collocationsData : [];
    if (cur.length === 0) patch.collocationsData = enriched.collocations;
  }
  if (enriched.confusables) {
    const cur = Array.isArray(existing.confusablesData) ? existing.confusablesData : [];
    if (cur.length === 0) patch.confusablesData = enriched.confusables;
  }

  // Source attribution
  const enrich = existing.enrichmentData && typeof existing.enrichmentData === 'object'
    ? { ...existing.enrichmentData }
    : {};
  const sources = Array.isArray(enrich.sources) ? enrich.sources : [];
  const tag = `enrich-n2:${enrich.provider || 'deepseek'}`;
  if (!sources.includes(tag)) {
    enrich.sources = [...sources, tag];
    enrich.lastEnrichedAt = new Date().toISOString();
    enrich.provider = enrich.provider || 'deepseek';
    patch.enrichmentData = enrich;
  }

  return patch;
}

async function main() {
  loadEnv();
  const args = parseArgs(process.argv);

  const baseUrl = process.env.LLM_BASE_URL;
  const apiKey = process.env.LLM_API_KEY;
  const model = process.env.LLM_MODEL || 'deepseek-chat';

  if (!baseUrl || !apiKey) {
    console.error('LLM_BASE_URL and LLM_API_KEY must be set in .env');
    process.exitCode = 1;
    return;
  }

  // Pull candidates: core book words missing one or more fields
  const where = {
    isCoreBookWord: true,
    OR: [
      { phonetic: null },
      { chineseGloss: null },
      { englishDefinition: null },
      { exampleSentence: null },
      { cefrLevel: null },
    ],
  };
  if (args.filter) where.sourceBookType = args.filter;

  const candidates = await prisma.lexeme.findMany({
    where,
    take: args.limit,
    orderBy: [{ rank: 'asc' }, { id: 'asc' }],
  });

  console.log(`[N2] picked ${candidates.length} candidates (limit=${args.limit}${args.filter ? `, filter=${args.filter}` : ''})`);
  if (args.dryRun) {
    console.log('[N2] dry-run — listing first 20:');
    for (const c of candidates.slice(0, 20)) {
      const missing = [];
      if (!c.phonetic) missing.push('phonetic');
      if (!c.chineseGloss) missing.push('chineseGloss');
      if (!c.englishDefinition) missing.push('englishDefinition');
      if (!c.exampleSentence) missing.push('exampleSentence');
      if (!c.cefrLevel) missing.push('cefrLevel');
      console.log(`  ${c.lemma}: missing ${missing.join(', ')}`);
    }
    return;
  }

  let enriched = 0, skipped = 0, errors = 0;
  const concurrency = Math.max(1, Math.min(8, args.concurrency));

  // Simple worker pool
  let cursor = 0;
  async function worker(id) {
    while (true) {
      const idx = cursor++;
      if (idx >= candidates.length) return;
      const lex = candidates[idx];
      try {
        const raw = await callLlm({
          baseUrl, apiKey, model,
          system: SYSTEM_PROMPT,
          user: buildUserPrompt(lex),
        });
        const result = normalizeEnriched(raw, lex.lemma);
        const patch = diffPatch(lex, result);
        if (Object.keys(patch).length > 0) {
          await prisma.lexeme.update({ where: { id: lex.id }, data: patch });
          enriched++;
        } else {
          skipped++;
        }
        if ((enriched + skipped + errors) % 20 === 0) {
          console.log(`  progress: ${enriched + skipped + errors}/${candidates.length} (enriched=${enriched}, skipped=${skipped}, errors=${errors})`);
        }
      } catch (e) {
        errors++;
        if (errors < 5) console.error(`  [w${id}] failed ${lex.lemma}: ${e.message}`);
      }
    }
  }

  const workers = [];
  for (let i = 0; i < concurrency; i++) workers.push(worker(i));
  await Promise.all(workers);

  console.log(`\n[N2] done: enriched=${enriched}, skipped=${skipped}, errors=${errors}, total=${candidates.length}`);
}

main()
  .catch((e) => { console.error(e); process.exitCode = 1; })
  .finally(() => prisma.$disconnect());
