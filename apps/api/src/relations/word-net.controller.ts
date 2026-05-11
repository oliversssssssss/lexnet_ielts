import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { WordNetService } from './word-net.service';
import { MOCK_CURRENT_USER } from '../auth/mock-current-user';

@Controller('wordnet')
export class WordNetController {
  constructor(private readonly wordNetService: WordNetService) {}

  @Get('lexeme/:lexemeId')
  getWordNet(@Param('lexemeId') lexemeId: string) {
    return this.wordNetService.getWordNet(lexemeId, MOCK_CURRENT_USER.id);
  }

  @Post('study-pack/:lexemeId')
  generateStudyPack(@Param('lexemeId') lexemeId: string) {
    return this.wordNetService.generateStudyPack(lexemeId, MOCK_CURRENT_USER.id);
  }

  @Post('study-packs')
  generateStudyPacks(@Body('lexemeIds') lexemeIds: string[]) {
    return this.wordNetService.generateStudyPacksForLexemeIds(lexemeIds ?? [], MOCK_CURRENT_USER.id);
  }

  @Post('build-relations')
  buildRelations() {
    return this.wordNetService.buildWordNetRelations();
  }
}
