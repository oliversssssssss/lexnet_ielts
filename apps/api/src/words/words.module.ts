import { Module } from '@nestjs/common';
import { AiModule } from '../ai/ai.module';
import { LexemesModule } from '../lexemes/lexemes.module';
import { QueueModule } from '../queue/queue.module';
import { RelationsModule } from '../relations/relations.module';
import { WordsController } from './words.controller';
import { WordsRepository } from './words.repository';
import { WordsService } from './words.service';

@Module({
  imports: [LexemesModule, RelationsModule, AiModule, QueueModule],
  controllers: [WordsController],
  providers: [WordsRepository, WordsService]
})
export class WordsModule {}
