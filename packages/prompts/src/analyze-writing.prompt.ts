export const ANALYZE_WRITING_PROMPT_VERSION = 'analyze-writing.ielts.v1';
export const ANALYZE_WRITING_SCHEMA_NAME = 'lexnet.analyze-writing.response.v1';

export const ANALYZE_WRITING_JSON_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: [
    'overallBand', 'taskResponse', 'coherenceAndCohesion',
    'lexicalResource', 'grammaticalRangeAndAccuracy',
    'strengths', 'weaknesses', 'upgradeSuggestions', 'keyProblemSentences'
  ],
  properties: {
    overallBand: { type: 'number', minimum: 0, maximum: 9 },
    taskResponse: {
      type: 'object',
      additionalProperties: false,
      required: ['band', 'comment', 'keyIssues'],
      properties: {
        band: { type: 'number' },
        comment: { type: 'string' },
        keyIssues: { type: 'array', items: { type: 'string' } }
      }
    },
    coherenceAndCohesion: {
      type: 'object',
      additionalProperties: false,
      required: ['band', 'comment', 'keyIssues'],
      properties: {
        band: { type: 'number' },
        comment: { type: 'string' },
        keyIssues: { type: 'array', items: { type: 'string' } }
      }
    },
    lexicalResource: {
      type: 'object',
      additionalProperties: false,
      required: ['band', 'comment', 'keyIssues'],
      properties: {
        band: { type: 'number' },
        comment: { type: 'string' },
        keyIssues: { type: 'array', items: { type: 'string' } }
      }
    },
    grammaticalRangeAndAccuracy: {
      type: 'object',
      additionalProperties: false,
      required: ['band', 'comment', 'keyIssues'],
      properties: {
        band: { type: 'number' },
        comment: { type: 'string' },
        keyIssues: { type: 'array', items: { type: 'string' } }
      }
    },
    strengths: { type: 'array', items: { type: 'string' } },
    weaknesses: { type: 'array', items: { type: 'string' } },
    upgradeSuggestions: { type: 'array', items: { type: 'string' } },
    keyProblemSentences: { type: 'array', items: { type: 'string' } }
  }
} as const;

const ANALYZE_WRITING_SYSTEM_PROMPT = `
You are an experienced IELTS examiner. Analyze the provided writing response according to the official IELTS Writing Task 2 band descriptors.

Rules:
- Return JSON only, following the schema exactly.
- Score each criterion on the IELTS 9-band scale (0-9, half bands allowed e.g. 6.5).
- Provide concise, actionable comments for each criterion.
- Identify key problem sentences from the response (exact quotes).
- Suggest specific upgrades for vocabulary, grammar, and structure.
- Be fair but rigorous — do not inflate scores.
`.trim();

export type BuildAnalyzeWritingPromptInput = {
  promptText?: string;
  responseText: string;
};

export function buildAnalyzeWritingPrompt(input: BuildAnalyzeWritingPromptInput) {
  const userPrompt = [
    '## IELTS Writing Task',
    input.promptText ? `Prompt: ${input.promptText}` : 'Prompt: (not provided — analyze the response text directly)',
    '',
    '## Student Response',
    input.responseText,
    '',
    'Analyze this response according to the IELTS Writing Task 2 band descriptors.',
    'Return JSON only and match the schema exactly.',
    `Schema name: ${ANALYZE_WRITING_SCHEMA_NAME}`
  ].join('\n');

  return {
    version: ANALYZE_WRITING_PROMPT_VERSION,
    schemaName: ANALYZE_WRITING_SCHEMA_NAME,
    system: ANALYZE_WRITING_SYSTEM_PROMPT,
    user: userPrompt,
    jsonSchema: ANALYZE_WRITING_JSON_SCHEMA,
    responseMode: 'json-only' as const
  };
}
