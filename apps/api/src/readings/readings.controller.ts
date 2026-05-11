import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import type { ReadingSessionDetail, ReadingMatchResponse } from '@lexnet/shared-types';
import { CreateReadingDto } from './dto/create-reading.dto';
import { UpdateReadingDto } from './dto/update-reading.dto';
import { ReadingsService } from './readings.service';
import { WordNetService } from '../relations/word-net.service';
import { MOCK_CURRENT_USER } from '../auth/mock-current-user';

@Controller('readings')
export class ReadingsController {
  constructor(
    private readonly readingsService: ReadingsService,
    private readonly wordNetService: WordNetService
  ) {}

  @Post()
  create(@Body() body: CreateReadingDto): Promise<ReadingSessionDetail> {
    return this.readingsService.create(body);
  }

  @Get()
  list(@Query('page') page?: string, @Query('pageSize') pageSize?: string) {
    return this.readingsService.list(Number(page) || 1, Number(pageSize) || 10);
  }

  @Get(':id')
  getById(@Param('id') id: string): Promise<ReadingSessionDetail> {
    return this.readingsService.getById(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() body: UpdateReadingDto): Promise<ReadingSessionDetail> {
    return this.readingsService.update(id, body);
  }

  @Delete(':id')
  delete(@Param('id') id: string): Promise<{ id: string; deleted: boolean }> {
    return this.readingsService.delete(id);
  }

  @Post(':id/match-words')
  async matchWords(@Param('id') id: string): Promise<ReadingMatchResponse> {
    return this.readingsService.matchWords(id);
  }

  @Post(':id/study-packs')
  async getReadingStudyPacks(@Param('id') id: string) {
    const reading = await this.readingsService.matchWords(id);
    const lexemeIds = (reading.lexiconAnalysis?.baselineMatches?.words ?? [])
      .slice(0, 12)
      .map((w: any) => w.lexemeId);
    const packs = await this.wordNetService.generateStudyPacksForLexemeIds(lexemeIds, MOCK_CURRENT_USER.id);
    return { readingId: id, packs, topWords: lexemeIds.length };
  }
}
