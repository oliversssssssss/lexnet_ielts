export const ENRICH_WORD_PROMPT_VERSION = 'enrich-word.v2';
export const ENRICH_WORD_SCHEMA_NAME = 'lexnet.enrich-word.response.v2';

// v2 — adds structured fields the v1 prompt didn't ask for. The N2 enrich worker
// writes these fields directly back to the Lexeme columns (phonetic, chineseGloss,
// englishDefinition, cefrLevel, topicTags) so study cards become rich without
// requiring the consumer to unpack the enrichmentData blob.
export const ENRICH_WORD_JSON_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: [
    'lemma',
    'summary',
    'meanings',
    'collocations',
    'synonyms',
    'confusables',
    'wordFormation',
    'exampleSentence',
    'phonetic',
    'chineseGloss',
    'englishDefinition',
    'cefrLevel',
    'topicTags',
    'usageScenes'
  ],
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
    exampleSentence: { type: 'string' },
    phonetic: { type: 'string' },
    chineseGloss: { type: 'string' },
    englishDefinition: { type: 'string' },
    cefrLevel: { type: 'string' },
    topicTags: {
      type: 'array',
      items: { type: 'string' }
    },
    usageScenes: {
      type: 'array',
      items: { type: 'string' }
    }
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
- follow the provided JSON schema exactly — include every required field
- keep content practical, concise, and learner-friendly
- prefer high-value collocations and confusable words over broad dictionary dumps
- if unsure, return conservative empty arrays or empty strings instead of guessing
- phonetic must be IPA wrapped in slashes, e.g. "/əˈbændən/"
- chineseGloss must be in simplified Chinese, semicolon-separated for multiple senses
- englishDefinition should be one sentence, ≤25 words, learner-friendly
- cefrLevel must be one of A1, A2, B1, B2, C1, C2
- topicTags should be 1-3 IELTS topics (e.g. "education", "environment", "technology")
- usageScenes should be 1-2 of: academic, formal, spoken, writing, technical, casual
- exampleSentence must be a single IELTS-level sentence that uses the lemma naturally
`.trim();

export function buildEnrichWordPrompt(input: BuildEnrichWordPromptInput) {
  const lines = [
    `Target lemma: ${input.lemma}`,
    `Language: ${input.language ?? 'en'}`,
    `Part of speech hint: ${input.partOfSpeech ?? 'unknown'}`,
    `CEFR hint: ${input.cefrLevel ?? 'unknown'}`,
    `Notes from user: ${input.notes ?? 'none'}`,
    '',
    'Return JSON only and match the schema exactly. Include every required field, using empty string or empty array for fields you cannot confidently fill.',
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
