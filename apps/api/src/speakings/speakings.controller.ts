import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import type { SpeakingSessionDetail } from '@lexnet/shared-types';
import { CreateSpeakingDto } from './dto/create-speaking.dto';
import { UpdateSpeakingDto } from './dto/update-speaking.dto';
import { SpeakingsService } from './speakings.service';
import { WordNetService } from '../relations/word-net.service';
import { AiService } from '../ai/ai.service';
import { MOCK_CURRENT_USER } from '../auth/mock-current-user';

@Controller('speakings')
export class SpeakingsController {
  constructor(
    private readonly speakingsService: SpeakingsService,
    private readonly aiService: AiService,
    private readonly wordNetService: WordNetService
  ) {}

  @Post()
  create(@Body() body: CreateSpeakingDto): Promise<SpeakingSessionDetail> {
    return this.speakingsService.create(body);
  }

  @Get()
  list(@Query('page') page?: string, @Query('pageSize') pageSize?: string) {
    return this.speakingsService.list(Number(page) || 1, Number(pageSize) || 10);
  }

  @Get(':id')
  getById(@Param('id') id: string): Promise<SpeakingSessionDetail> {
    return this.speakingsService.getById(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() body: UpdateSpeakingDto): Promise<SpeakingSessionDetail> {
    return this.speakingsService.update(id, body);
  }

  @Delete(':id')
  delete(@Param('id') id: string): Promise<{ id: string; deleted: boolean }> {
    return this.speakingsService.delete(id);
  }

  @Post(':id/score')
  async score(@Param('id') id: string) {
    const speaking = await this.speakingsService.getById(id);

    if (!this.aiService.isConfigured()) {
      throw new Error('AI provider not configured. Set LLM_BASE_URL and LLM_API_KEY in .env.');
    }

    const transcript = speaking.transcriptText ?? 'No transcript provided';
    const analysisRaw = await this.aiService.enrichWord({
      lemma: 'speaking score',
      language: 'en',
      notes: `Score this IELTS speaking response:\nPrompt: ${speaking.promptText ?? 'N/A'}\nTranscript: ${transcript}`
    });

    const score = {
      summary: analysisRaw.summary,
      strengths: analysisRaw.synonyms.slice(0, 3),
      weaknesses: analysisRaw.confusables.slice(0, 3),
      suggestions: analysisRaw.collocations.slice(0, 3)
    };

    return this.speakingsService.saveScore(id, score);
  }

  @Get(':id/study-packs')
  async getSpeakingStudyPacks(@Param('id') id: string) {
    const speaking = await this.speakingsService.getById(id);
    const transcriptText = (speaking.transcriptText ?? '').toLowerCase();
    const words = transcriptText.split(/[^a-z-']+/).filter(w => w.length > 2);
    const uniqueWords = [...new Set(words)].slice(0, 20);

    const lexemeIds = await this.wordNetService.findLexemeIdsByWords(uniqueWords);
    const packs = await this.wordNetService.generateStudyPacksForLexemeIds(
      lexemeIds.slice(0, 8), MOCK_CURRENT_USER.id
    );

    // Unused studied words
    const unusedStudied = await this.wordNetService.findUnusedStudiedWords(
      MOCK_CURRENT_USER.id, uniqueWords, 2, 6
    );

    return { speakingId: id, packs, matchedWords: lexemeIds.length, unusedStudied };
  }
}
