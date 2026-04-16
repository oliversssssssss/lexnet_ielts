import { Module } from '@nestjs/common';
import { LexemesRepository } from './lexemes.repository';
import { LexemesService } from './lexemes.service';

@Module({
  providers: [LexemesRepository, LexemesService],
  exports: [LexemesService]
})
export class LexemesModule {}
