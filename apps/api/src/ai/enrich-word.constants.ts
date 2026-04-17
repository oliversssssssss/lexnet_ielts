export const ENRICH_WORD_TASK_NAME = 'enrich-word' as const;
export const ENRICH_WORD_PROMPT_VERSION = 'enrich-word.v1' as const;
export const ENRICH_WORD_SCHEMA_NAME = 'lexnet.enrich-word.response.v1' as const;

export type EnrichWordPromptPreviewInput = {
  lemma: string;
  language?: string;
  partOfSpeech?: string;
  cefrLevel?: string;
  notes?: string;
};

export function buildEnrichWordPromptPreview(input: EnrichWordPromptPreviewInput) {
  return {
    version: ENRICH_WORD_PROMPT_VERSION,
    schemaName: ENRICH_WORD_SCHEMA_NAME,
    source: '@lexnet/prompts::buildEnrichWordPrompt',
    responseMode: 'json-only' as const,
    preview: {
      lemma: input.lemma,
      language: input.language ?? 'en',
      partOfSpeech: input.partOfSpeech ?? 'unknown',
      cefrLevel: input.cefrLevel ?? 'unknown',
      notes: input.notes ?? 'none'
    }
  };
}
