import { Injectable } from '@nestjs/common';
import { AiService } from '../ai/ai.service';
import type { EnrichWordQueuedResult, EnrichWordTaskPayload } from '../ai/ai.types';
import {
  ENRICH_WORD_PROMPT_VERSION,
  ENRICH_WORD_SCHEMA_NAME,
  ENRICH_WORD_TASK_NAME
} from '../ai/enrich-word.constants';

@Injectable()
export class QueueService {
  constructor(private readonly aiService: AiService) {}

  enqueueEnrichWord(payload: EnrichWordTaskPayload): EnrichWordQueuedResult {
    const requestedAt = new Date().toISOString();
    const jobId = `enrich-word:${payload.lexemeId}:${Date.now()}`;

    return {
      publicState: {
        status: 'queued-placeholder',
        jobId,
        queueName: 'word-enrichment',
        taskName: ENRICH_WORD_TASK_NAME,
        promptVersion: ENRICH_WORD_PROMPT_VERSION,
        schemaName: ENRICH_WORD_SCHEMA_NAME,
        responseMode: 'json-only',
        validationStatus: 'reserved',
        requestedAt
      },
      draft: this.aiService.createEnrichWordDraft({
        lexemeId: payload.lexemeId,
        lemma: payload.lemma,
        language: payload.language,
        partOfSpeech: payload.partOfSpeech ?? undefined,
        notes: payload.notes ?? undefined,
        requestedAt
      })
    };
  }
}
