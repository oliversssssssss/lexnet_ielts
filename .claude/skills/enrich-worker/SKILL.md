---
name: enrich-worker
description: How to write or extend a LexNet IELTS word-enrichment job that uses DeepSeek (or any OpenAI-compatible LLM) to fill missing Lexeme fields — phonetic, englishDefinition, exampleSentence, collocations, confusables, topicTags. Use this skill whenever the task involves bulk-enriching the lexicon, writing a script under `prisma/` or `apps/api/src/enrich/` that calls the LLM provider, adding new enrichment fields, designing search-augmented enrichment, or debugging why enriched fields come back empty / malformed.
---

# Enrich worker

LexNet stores enrichable Lexeme fields as nullable. The job of an enrichment worker is to find rows with gaps, call the LLM, validate the JSON, and write back. The default provider is **DeepSeek V4** via OpenAI-compatible API.

## Mental model

```
[scan]──▶ pick N rows missing field X
   │
   ▼
[prompt]──▶ build batched prompt (10–30 lemmas per call)
   │
   ▼
[call]──▶ POST /v1/chat/completions, response_format=json_object
   │
   ▼
[validate]──▶ JSON schema check; reject bad shapes
   │
   ▼
[write]──▶ Prisma update, only fill nulls, never overwrite curated
```

Same idempotency rules as `lexicon-seed-pipeline`: never overwrite a non-null curated field.

## Provider config

From env (`.env` / `.env.example`):

```
LLM_BASE_URL=https://api.deepseek.com/v1
LLM_API_KEY=sk-...
LLM_MODEL=deepseek-chat
```

Compatible with any OpenAI-style endpoint. If the env vars are missing, the worker should log "AI not configured" and exit cleanly — never crash the build.

## Prompt template

Centralize prompts in `packages/prompts/`. Keep one template per enrichment task. Output **must** be JSON validated against a JSON Schema declared next to the prompt.

Skeleton:

```ts
// packages/prompts/src/enrich-batch.ts
export const ENRICH_BATCH_PROMPT = `You are an IELTS lexicographer.
For each word, produce a JSON object with exactly these fields:
  phonetic: IPA in slashes
  englishDefinition: 1 sentence, ≤25 words
  exampleSentence: 1 IELTS-level sentence using the word
  collocations: array of {phrase, gloss} (3–5 items)
  confusables: array of {lemma, why} (0–3 items)
  topicTags: array of 1–3 IELTS topic strings
Return {"results": [{"lemma": ..., ...}]}.`;

export const ENRICH_BATCH_SCHEMA = {
  type: 'object',
  required: ['results'],
  properties: {
    results: {
      type: 'array',
      items: {
        type: 'object',
        required: ['lemma'],
        properties: {
          lemma: { type: 'string' },
          phonetic: { type: 'string' },
          englishDefinition: { type: 'string' },
          exampleSentence: { type: 'string' },
          collocations: { type: 'array', items: { type: 'object', required: ['phrase'] } },
          confusables: { type: 'array', items: { type: 'object', required: ['lemma'] } },
          topicTags: { type: 'array', items: { type: 'string' } },
        },
      },
    },
  },
};
```

## Batching

Call the LLM with 10–30 lemmas per request. Larger batches lower per-word cost but increase JSON-parse failure risk. If parse fails, halve the batch and retry; if still failing at batch size 1, skip and log.

## Search-augmented enrich (N6 future)

When DeepSeek alone is insufficient, the worker should:

1. First search a configured provider (web search MCP, Cambridge dictionary search, or similar) for the lemma.
2. Pass the top 3 snippets to DeepSeek in the prompt as "reference material".
3. Validate the same way.

Register search providers in a `SearchRegistry` alongside `LLMRegistry`. Keep providers behind interfaces so they're swappable.

## Validation gates

Before writing:

- `phonetic` must start and end with `/`.
- `exampleSentence` must contain the lemma (case-insensitive, allow morphology).
- `collocations` items must have `phrase`.
- All string fields must be ≤200 chars to keep DB rows small.

Reject the whole record (don't write partial) on schema fail. Log the bad payload to `logs/enrich-rejects.jsonl` for later inspection — don't drop it silently.

## Cost & rate

- Cost target: ≤$0.001 per word at DeepSeek pricing.
- Run with concurrency = 4 (DeepSeek's free tier handles this comfortably). Don't fan out 50 calls in parallel.
- Add a `--limit N` flag so you can dry-run on 20 words before processing 3000.

## Writing back

```js
await prisma.lexeme.update({
  where: { id: lexeme.id },
  data: {
    phonetic: lexeme.phonetic ?? result.phonetic ?? null,
    englishDefinition: lexeme.englishDefinition ?? result.englishDefinition ?? null,
    exampleSentence: lexeme.exampleSentence ?? result.exampleSentence ?? null,
    collocationsData: lexeme.collocationsData ?? result.collocations ?? null,
    confusablesData: lexeme.confusablesData ?? result.confusables ?? null,
    topicTags: mergeTags(lexeme.topicTags, result.topicTags),  // union, dedup
    enrichmentData: { ...(lexeme.enrichmentData ?? {}), lastEnrichedAt: new Date().toISOString(), provider: 'deepseek' },
  },
});
```

## Where to put the worker

- One-shot bulk fill: `prisma/enrich-lexicon-<phase>.mjs`. Run with `node prisma/enrich-lexicon-n2.mjs`.
- Per-word on-demand (called from the UI): `apps/api/src/enrich/enrich.service.ts`. Already exists — extend it, don't fork.
- Queued background: defer until BullMQ is actually wired up. Don't build a fake queue.

## Don't

- Don't ask the LLM for "everything about this word" — too unstructured. Always specify exact fields.
- Don't trust the LLM's idea of CEFR level — that field is curated, not enriched.
- Don't overwrite `chineseGloss` from English-trained models — the bilingual fidelity is poor. Use a translation-specific prompt for CN gloss, or skip.
