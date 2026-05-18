import { Controller, Get, Param, Post, Query } from '@nestjs/common';
import { WordNetService } from './word-net.service';
import { MOCK_CURRENT_USER } from '../auth/mock-current-user';

@Controller('wordnet')
export class WordNetController {
  constructor(private readonly wordNetService: WordNetService) {}

  @Get('lexeme/:lexemeId')
  getWordNet(@Param('lexemeId') lexemeId: string) {
    return this.wordNetService.getWordNet(lexemeId, MOCK_CURRENT_USER.id);
  }

  @Get('study-pack/:lexemeId')
  generateStudyPack(@Param('lexemeId') lexemeId: string) {
    return this.wordNetService.generateStudyPack(lexemeId, MOCK_CURRENT_USER.id);
  }

  @Get('study-packs')
  generateStudyPacks(@Query('ids') ids: string) {
    const lexemeIds = ids ? ids.split(',') : [];
    return this.wordNetService.generateStudyPacksForLexemeIds(lexemeIds, MOCK_CURRENT_USER.id);
  }

  @Post('build-relations')
  buildRelations() {
    return this.wordNetService.buildWordNetRelations();
  }

  // N3 — Graph entry & overview
  @Get('search')
  search(@Query('q') q: string, @Query('limit') limit?: string) {
    return this.wordNetService.searchLexemes(q || '', limit ? parseInt(limit, 10) : 20);
  }

  @Get('stats')
  graphStats() {
    return this.wordNetService.getGraphStats();
  }
}
