import { Injectable, Logger } from '@nestjs/common';
import type { EnrichWordResult } from '@lexnet/shared-types';
import { buildEnrichWordPrompt, ENRICH_WORD_JSON_SCHEMA } from '@lexnet/prompts';
import { LlmProviderService } from './llm-provider.service';
import type { EnrichWordTaskBlueprintInput, EnrichWordTaskDraft } from './ai.types';
import {
  ENRICH_WORD_PROMPT_VERSION,
  ENRICH_WORD_SCHEMA_NAME,
  ENRICH_WORD_TASK_NAME,
  buildEnrichWordPromptPreview
} from './enrich-word.constants';

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);

  constructor(private readonly llmProvider: LlmProviderService) {}

  isConfigured(): boolean {
    return this.llmProvider.isConfigured();
  }

  async enrichWord(input: {
    lemma: string;
    language?: string;
    partOfSpeech?: string | null;
    cefrLevel?: string | null;
    notes?: string | null;
  }): Promise<EnrichWordResult> {
    const prompt = buildEnrichWordPrompt({
      lemma: input.lemma,
      language: input.language ?? 'en',
      partOfSpeech: input.partOfSpeech ?? undefined,
      cefrLevel: input.cefrLevel ?? undefined,
      notes: input.notes ?? undefined
    });

    const raw = await this.llmProvider.complete({
      messages: [
        { role: 'system', content: prompt.system },
        { role: 'user', content: prompt.user }
      ],
      responseFormat: { type: 'json_object' },
      temperature: 0.3,
      maxTokens: 2048
    });

    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      throw new Error('LLM returned invalid JSON for word enrichment');
    }

    const result = parsed as Record<string, unknown>;

    if (!result.lemma || typeof result.lemma !== 'string') {
      throw new Error('LLM enrichment response missing required field: lemma');
    }

    return {
      lemma: result.lemma as string,
      summary: (result.summary as string) ?? '',
      meanings: Array.isArray(result.meanings)
        ? result.meanings.map((m: Record<string, unknown>) => ({
            partOfSpeech: (m.partOfSpeech as string) ?? '',
            gloss: (m.gloss as string) ?? ''
          }))
        : [],
      collocations: Array.isArray(result.collocations) ? (result.collocations as string[]) : [],
      synonyms: Array.isArray(result.synonyms) ? (result.synonyms as string[]) : [],
      confusables: Array.isArray(result.confusables) ? (result.confusables as string[]) : [],
      wordFormation: (result.wordFormation as string) ?? '',
      exampleSentence: (result.exampleSentence as string) ?? ''
    } as EnrichWordResult;
  }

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
