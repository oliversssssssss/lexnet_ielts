export const ENRICH_WORD_PROMPT_VERSION = 'enrich-word.v1';
export const ENRICH_WORD_SCHEMA_NAME = 'lexnet.enrich-word.response.v1';

export const ENRICH_WORD_JSON_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['lemma', 'summary', 'meanings', 'collocations', 'synonyms', 'confusables', 'wordFormation', 'exampleSentence'],
  properties: {
    lemma: { type: 'string' },
    summary: { type: 'string' },
    meanings: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['partOfSpeech', 'gloss'],
        properties: {
          partOfSpeech: { type: 'string' },
          gloss: { type: 'string' }
        }
      }
    },
    collocations: {
      type: 'array',
      items: { type: 'string' }
    },
    synonyms: {
      type: 'array',
      items: { type: 'string' }
    },
    confusables: {
      type: 'array',
      items: { type: 'string' }
    },
    wordFormation: { type: 'string' },
    exampleSentence: { type: 'string' }
  }
} as const;

export type BuildEnrichWordPromptInput = {
  lemma: string;
  language?: string;
  partOfSpeech?: string;
  cefrLevel?: string;
  notes?: string;
};

export const ENRICH_WORD_SYSTEM_PROMPT = `
You enrich a single English lexeme for IELTS self-study.

Rules:
- return JSON only
- follow the provided JSON schema exactly
- keep content practical, concise, and learner-friendly
- avoid unsupported claims
- prefer high-value collocations and confusable words over broad dictionary dumps
- if unsure, return conservative empty arrays instead of guessing
`.trim();

export function buildEnrichWordPrompt(input: BuildEnrichWordPromptInput) {
  const lines = [
    `Target lemma: ${input.lemma}`,
    `Language: ${input.language ?? 'en'}`,
    `Part of speech hint: ${input.partOfSpeech ?? 'unknown'}`,
    `CEFR hint: ${input.cefrLevel ?? 'unknown'}`,
    `Notes from user: ${input.notes ?? 'none'}`,
    '',
    'Return JSON only and match the schema exactly.',
    `Schema name: ${ENRICH_WORD_SCHEMA_NAME}`
  ];

  return {
    version: ENRICH_WORD_PROMPT_VERSION,
    schemaName: ENRICH_WORD_SCHEMA_NAME,
    system: ENRICH_WORD_SYSTEM_PROMPT,
    user: lines.join('\n'),
    jsonSchema: ENRICH_WORD_JSON_SCHEMA,
    responseMode: 'json-only' as const
  };
}
