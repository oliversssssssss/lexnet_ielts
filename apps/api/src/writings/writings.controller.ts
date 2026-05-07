import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import type { WritingSessionDetail } from '@lexnet/shared-types';
import { CreateWritingDto } from './dto/create-writing.dto';
import { UpdateWritingDto } from './dto/update-writing.dto';
import { WritingsService } from './writings.service';
import { AiService } from '../ai/ai.service';

@Controller('writings')
export class WritingsController {
  constructor(
    private readonly writingsService: WritingsService,
    private readonly aiService: AiService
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

    const analysisRaw = await this.aiService.enrichWord({
      lemma: 'writing analysis',
      language: 'en',
      notes: `Analyze this IELTS writing response:\nPrompt: ${writing.promptText ?? 'N/A'}\nResponse: ${writing.responseText}`
    });

    const analysis = {
      summary: analysisRaw.summary,
      strengths: analysisRaw.synonyms.slice(0, 3),
      weaknesses: analysisRaw.confusables.slice(0, 3),
      suggestions: analysisRaw.collocations.slice(0, 3)
    };

    return this.writingsService.getAnalysis(id, analysis);
  }
}
