import { Body, Controller, Post } from '@nestjs/common';
import type { EnrichWordApiResponse } from '@lexnet/shared-types';
import { Prisma } from '@prisma/client';
import { AiService } from './ai.service';
import { EnrichWordDto } from './dto/enrich-word.dto';
import { LexemesService } from '../lexemes/lexemes.service';
import { MOCK_CURRENT_USER } from '../auth/mock-current-user';
import { PrismaService } from '../prisma/prisma.service';

@Controller('ai')
export class AiController {
  constructor(
    private readonly aiService: AiService,
    private readonly lexemesService: LexemesService,
    private readonly prisma: PrismaService
  ) {}

  @Post('enrich-word')
  async enrichWord(@Body() body: EnrichWordDto): Promise<EnrichWordApiResponse> {
    if (!this.aiService.isConfigured()) {
      throw new Error(
        'AI provider not configured. Set LLM_BASE_URL and LLM_API_KEY in .env to enable word enrichment.'
      );
    }

    const lemma = body.lemma.trim();
    const owner = await this.ensureOwnerUser();
    const lexeme = await this.lexemesService.findOrCreate({
      lemma,
      language: body.language ?? 'en',
      partOfSpeech: body.partOfSpeech ?? null,
      cefrLevel: body.cefrLevel ?? null,
      notes: body.notes ?? null
    });

    const enrichment = await this.aiService.enrichWord({
      lemma,
      language: body.language,
      partOfSpeech: body.partOfSpeech,
      cefrLevel: body.cefrLevel,
      notes: body.notes
    });

    // N2 — fan enrichment into structured Lexeme columns (only fill nulls,
    // never overwrite curated values). The enrichmentData JSON blob still
    // holds the full response for debugging / future extension.
    const structuredPatch: Prisma.LexemeUpdateInput = {
      enrichmentData: enrichment as Prisma.InputJsonValue
    };
    if (!lexeme.phonetic && enrichment.phonetic) {
      structuredPatch.phonetic = enrichment.phonetic;
    }
    if (!lexeme.chineseGloss && enrichment.chineseGloss) {
      structuredPatch.chineseGloss = enrichment.chineseGloss;
    }
    if (!lexeme.englishDefinition && enrichment.englishDefinition) {
      structuredPatch.englishDefinition = enrichment.englishDefinition;
    }
    if (!lexeme.cefrLevel && enrichment.cefrLevel) {
      structuredPatch.cefrLevel = enrichment.cefrLevel;
    }
    if (!lexeme.exampleSentence && enrichment.exampleSentence) {
      structuredPatch.exampleSentence = enrichment.exampleSentence;
    }
    if (enrichment.topicTags && enrichment.topicTags.length > 0) {
      const existing = Array.isArray(lexeme.topicTags) ? (lexeme.topicTags as string[]) : [];
      const merged = Array.from(new Set([...existing, ...enrichment.topicTags]));
      if (merged.length !== existing.length) {
        structuredPatch.topicTags = merged as Prisma.InputJsonValue;
      }
    }
    if (enrichment.usageScenes && enrichment.usageScenes.length > 0) {
      const existing = Array.isArray(lexeme.usageSceneTags) ? (lexeme.usageSceneTags as string[]) : [];
      const merged = Array.from(new Set([...existing, ...enrichment.usageScenes]));
      if (merged.length !== existing.length) {
        structuredPatch.usageSceneTags = merged as Prisma.InputJsonValue;
      }
    }
    if (enrichment.collocations && enrichment.collocations.length > 0) {
      const existing = Array.isArray(lexeme.collocationsData) ? (lexeme.collocationsData as unknown[]) : [];
      if (existing.length === 0) {
        structuredPatch.collocationsData = enrichment.collocations
          .map((c) => ({ phrase: c })) as Prisma.InputJsonValue;
      }
    }
    if (enrichment.confusables && enrichment.confusables.length > 0) {
      const existing = Array.isArray(lexeme.confusablesData) ? (lexeme.confusablesData as unknown[]) : [];
      if (existing.length === 0) {
        structuredPatch.confusablesData = enrichment.confusables
          .map((c) => ({ lemma: c })) as Prisma.InputJsonValue;
      }
    }

    await this.prisma.lexeme.update({
      where: { id: lexeme.id },
      data: structuredPatch
    });

    const userWord = await this.prisma.userWord.findUnique({
      where: { userId_lexemeId: { userId: owner.id, lexemeId: lexeme.id } }
    });

    if (userWord) {
      await this.prisma.userWord.update({
        where: { id: userWord.id },
        data: { enrichmentStatus: 'completed', enrichmentRequestedAt: new Date() }
      });
    }

    return {
      wordId: userWord?.id,
      lexemeId: lexeme.id,
      lemma: lexeme.lemma,
      enrichment
    };
  }

  private async ensureOwnerUser() {
    return this.prisma.user.upsert({
      where: { email: MOCK_CURRENT_USER.email },
      update: { displayName: MOCK_CURRENT_USER.displayName },
      create: {
        id: MOCK_CURRENT_USER.id,
        email: MOCK_CURRENT_USER.email,
        displayName: MOCK_CURRENT_USER.displayName
      }
    });
  }
}
