import { Injectable, Logger } from '@nestjs/common';
import type { EnrichWordResult } from '@lexnet/shared-types';
import { buildEnrichWordPrompt, ENRICH_WORD_JSON_SCHEMA, buildAnalyzeWritingPrompt } from '@lexnet/prompts';
import type { WritingAiAnalysis } from '@lexnet/shared-types';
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

    const phonetic = typeof result.phonetic === 'string' ? result.phonetic.trim() : '';
    const normalizedPhonetic = phonetic
      ? (phonetic.startsWith('/') ? phonetic : `/${phonetic.replace(/^\/+|\/+$/g, '')}/`)
      : '';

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
      exampleSentence: (result.exampleSentence as string) ?? '',
      phonetic: normalizedPhonetic || undefined,
      chineseGloss: typeof result.chineseGloss === 'string' && result.chineseGloss.trim()
        ? result.chineseGloss.trim()
        : undefined,
      englishDefinition: typeof result.englishDefinition === 'string' && result.englishDefinition.trim()
        ? result.englishDefinition.trim()
        : undefined,
      cefrLevel: typeof result.cefrLevel === 'string' && /^[ABC][12]$/i.test(result.cefrLevel.trim())
        ? result.cefrLevel.trim().toUpperCase()
        : undefined,
      topicTags: Array.isArray(result.topicTags)
        ? (result.topicTags as unknown[]).map((t) => String(t).trim()).filter(Boolean)
        : undefined,
      usageScenes: Array.isArray(result.usageScenes)
        ? (result.usageScenes as unknown[]).map((t) => String(t).trim()).filter(Boolean)
        : undefined
    } as EnrichWordResult;
  }

  async analyzeWriting(input: {
    promptText?: string;
    responseText: string;
  }): Promise<WritingAiAnalysis> {
    const prompt = buildAnalyzeWritingPrompt({
      promptText: input.promptText,
      responseText: input.responseText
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
      throw new Error('LLM returned invalid JSON for writing analysis');
    }

    const r = parsed as Record<string, unknown>;

    return {
      overallBand: (r.overallBand as number) ?? 0,
      taskResponse: {
        band: ((r.taskResponse as Record<string, unknown>)?.band as number) ?? 0,
        comment: ((r.taskResponse as Record<string, unknown>)?.comment as string) ?? '',
        keyIssues: Array.isArray((r.taskResponse as Record<string, unknown>)?.keyIssues)
          ? ((r.taskResponse as Record<string, unknown>).keyIssues as string[])
          : []
      },
      coherenceAndCohesion: {
        band: ((r.coherenceAndCohesion as Record<string, unknown>)?.band as number) ?? 0,
        comment: ((r.coherenceAndCohesion as Record<string, unknown>)?.comment as string) ?? '',
        keyIssues: Array.isArray((r.coherenceAndCohesion as Record<string, unknown>)?.keyIssues)
          ? ((r.coherenceAndCohesion as Record<string, unknown>).keyIssues as string[])
          : []
      },
      lexicalResource: {
        band: ((r.lexicalResource as Record<string, unknown>)?.band as number) ?? 0,
        comment: ((r.lexicalResource as Record<string, unknown>)?.comment as string) ?? '',
        keyIssues: Array.isArray((r.lexicalResource as Record<string, unknown>)?.keyIssues)
          ? ((r.lexicalResource as Record<string, unknown>).keyIssues as string[])
          : []
      },
      grammaticalRangeAndAccuracy: {
        band: ((r.grammaticalRangeAndAccuracy as Record<string, unknown>)?.band as number) ?? 0,
        comment: ((r.grammaticalRangeAndAccuracy as Record<string, unknown>)?.comment as string) ?? '',
        keyIssues: Array.isArray((r.grammaticalRangeAndAccuracy as Record<string, unknown>)?.keyIssues)
          ? ((r.grammaticalRangeAndAccuracy as Record<string, unknown>).keyIssues as string[])
          : []
      },
      strengths: Array.isArray(r.strengths) ? (r.strengths as string[]) : [],
      weaknesses: Array.isArray(r.weaknesses) ? (r.weaknesses as string[]) : [],
      upgradeSuggestions: Array.isArray(r.upgradeSuggestions) ? (r.upgradeSuggestions as string[]) : [],
      keyProblemSentences: Array.isArray(r.keyProblemSentences) ? (r.keyProblemSentences as string[]) : [],
      unusedStudiedWords: [],
    };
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
