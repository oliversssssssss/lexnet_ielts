import { Injectable } from '@nestjs/common';
import {
  ENRICH_WORD_PROMPT_VERSION,
  ENRICH_WORD_SCHEMA_NAME,
  buildEnrichWordPrompt
} from '@lexnet/prompts';
import type { EnrichWordTaskBlueprintInput, EnrichWordTaskDraft } from './ai.types';

@Injectable()
export class AiService {
  createEnrichWordDraft(input: EnrichWordTaskBlueprintInput): EnrichWordTaskDraft {
    return {
      taskName: 'enrich-word',
      promptVersion: ENRICH_WORD_PROMPT_VERSION,
      schemaName: ENRICH_WORD_SCHEMA_NAME,
      responseMode: 'json-only',
      validationStatus: 'reserved',
      prompt: buildEnrichWordPrompt({
        lemma: input.lemma,
        language: input.language,
        partOfSpeech: input.partOfSpeech ?? undefined,
        cefrLevel: input.cefrLevel ?? undefined,
        notes: input.notes ?? undefined
      }),
      validation: {
        provider: 'json-schema',
        schemaName: ENRICH_WORD_SCHEMA_NAME,
        status: 'reserved'
      },
      processor: {
        mode: 'future-worker',
        queueName: 'word-enrichment',
        status: 'reserved'
      },
      payload: {
        lexemeId: input.lexemeId,
        lemma: input.lemma,
        language: input.language,
        partOfSpeech: input.partOfSpeech ?? undefined,
        notes: input.notes ?? undefined
      }
    };
  }
}
