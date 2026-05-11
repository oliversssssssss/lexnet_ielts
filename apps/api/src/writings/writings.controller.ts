import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import type { WritingSessionDetail } from '@lexnet/shared-types';
import { CreateWritingDto } from './dto/create-writing.dto';
import { UpdateWritingDto } from './dto/update-writing.dto';
import { WritingsService } from './writings.service';
import { WordNetService } from '../relations/word-net.service';
import { AiService } from '../ai/ai.service';
import { MOCK_CURRENT_USER } from '../auth/mock-current-user';

@Controller('writings')
export class WritingsController {
  constructor(
    private readonly writingsService: WritingsService,
    private readonly aiService: AiService,
    private readonly wordNetService: WordNetService
  ) {}

  @Post()
  create(@Body() body: CreateWritingDto): Promise<WritingSessionDetail> {
    return this.writingsService.create(body);
  }

  @Get()
  list(@Query('page') page?: string, @Query('pageSize') pageSize?: string) {
    return this.writingsService.list(Number(page) || 1, Number(pageSize) || 10);
  }

  @Get(':id')
  getById(@Param('id') id: string): Promise<WritingSessionDetail> {
    return this.writingsService.getById(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() body: UpdateWritingDto): Promise<WritingSessionDetail> {
    return this.writingsService.update(id, body);
  }

  @Delete(':id')
  delete(@Param('id') id: string): Promise<{ id: string; deleted: boolean }> {
    return this.writingsService.delete(id);
  }

  @Post(':id/analyze')
  async analyze(@Param('id') id: string) {
    const writing = await this.writingsService.getById(id);

    if (!this.aiService.isConfigured()) {
      throw new Error('AI provider not configured. Set LLM_BASE_URL and LLM_API_KEY in .env.');
    }

    const analysis = await this.aiService.analyzeWriting({
      promptText: writing.promptText ?? undefined,
      responseText: writing.responseText
    });

    // Detect unused studied words
    const responseWords = writing.responseText.toLowerCase().split(/[^a-z-']+/).filter(w => w.length > 2);
    const unusedStudiedWords = await this.wordNetService.findUnusedStudiedWords(
      MOCK_CURRENT_USER.id, responseWords, 2, 8
    );

    const enrichedAnalysis = { ...analysis, unusedStudiedWords };
    return this.writingsService.getAnalysis(id, enrichedAnalysis as unknown as Record<string, unknown>);
  }

  @Get(':id/study-packs')
  async getWritingStudyPacks(@Param('id') id: string) {
    const writing = await this.writingsService.getById(id);
    const responseText = writing.responseText.toLowerCase();
    const words = responseText.split(/[^a-z-']+/).filter((w) => w.length > 2);
    const uniqueWords = [...new Set(words)].slice(0, 20);

    const lexemeIds = await this.wordNetService.findLexemeIdsByWords(uniqueWords);
    const packs = await this.wordNetService.generateStudyPacksForLexemeIds(
      lexemeIds.slice(0, 8), MOCK_CURRENT_USER.id
    );
    return { writingId: id, packs, matchedWords: lexemeIds.length };
  }
}
