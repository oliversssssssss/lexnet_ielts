import type { BuildEnrichWordPromptInput } from '@lexnet/prompts';
import type { QueuedPlaceholderWordEnrichmentState } from '@lexnet/shared-types';

export type EnrichWordTaskPayload = {
  lexemeId: string;
  lemma: string;
  language: string;
  partOfSpeech?: string | null;
  notes?: string | null;
};

export type EnrichWordTaskDraft = {
  taskName: 'enrich-word';
  promptVersion: 'enrich-word.v1';
  schemaName: 'lexnet.enrich-word.response.v1';
  responseMode: 'json-only';
  validationStatus: 'reserved';
  prompt: ReturnType<typeof import('@lexnet/prompts').buildEnrichWordPrompt>;
  validation: {
    provider: 'json-schema';
    schemaName: 'lexnet.enrich-word.response.v1';
    status: 'reserved';
  };
  processor: {
    mode: 'future-worker';
    queueName: 'word-enrichment';
    status: 'reserved';
  };
  payload: EnrichWordTaskPayload;
};

export type EnrichWordTaskBlueprintInput = BuildEnrichWordPromptInput &
  EnrichWordTaskPayload & {
    requestedAt: string;
  };

export type EnrichWordQueuedResult = {
  publicState: QueuedPlaceholderWordEnrichmentState;
  draft: EnrichWordTaskDraft;
};
