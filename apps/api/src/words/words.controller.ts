import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseFilters } from '@nestjs/common';
import { CreateWordDto } from './dto/create-word.dto';
import { BatchCreateWordsDto } from './dto/batch-create-words.dto';
import { ListWordsQueryDto } from './dto/list-words-query.dto';
import { UpdateWordProfileDto } from './dto/update-word-profile.dto';
import { WordsHttpExceptionFilter } from './words.http-exception.filter';
import { WordsService } from './words.service';

@Controller('words')
@UseFilters(WordsHttpExceptionFilter)
export class WordsController {
  constructor(private readonly wordsService: WordsService) {}

  @Post()
  createWord(@Body() body: CreateWordDto) {
    return this.wordsService.createWord(body);
  }

  @Post('batch')
  batchCreateWords(@Body() body: BatchCreateWordsDto) {
    return this.wordsService.batchCreateWords(body);
  }

  @Get()
  listWords(@Query() query: ListWordsQueryDto) {
    return this.wordsService.listWords(query);
  }

  @Get(':wordId')
  getWordById(@Param('wordId') wordId: string) {
    return this.wordsService.getWordById(wordId);
  }

  @Patch(':wordId/profile')
  updateWordProfile(@Param('wordId') wordId: string, @Body() body: UpdateWordProfileDto) {
    return this.wordsService.updateWordProfile(wordId, body);
  }

  @Delete(':wordId')
  deleteWord(@Param('wordId') wordId: string) {
    return this.wordsService.deleteWord(wordId);
  }
}
