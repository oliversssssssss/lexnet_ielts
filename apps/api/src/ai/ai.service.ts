import { Injectable } from '@nestjs/common';
import type { EnrichWordTaskBlueprintInput, EnrichWordTaskDraft } from './ai.types';
import {
  ENRICH_WORD_PROMPT_VERSION,
  ENRICH_WORD_SCHEMA_NAME,
  ENRICH_WORD_TASK_NAME,
  buildEnrichWordPromptPreview
} from './enrich-word.constants';

@Injectable()
export class AiService {
  createEnrichWordDraft(input: EnrichWordTaskBlueprintInput): EnrichWordTaskDraft {
    return {
      taskName: ENRICH_WORD_TASK_NAME,
      promptVersion: ENRICH_WORD_PROMPT_VERSION,
      schemaName: ENRICH_WORD_SCHEMA_NAME,
      responseMode: 'json-only',
      validationStatus: 'reserved',
      prompt: buildEnrichWordPromptPreview({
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
