import { Module } from '@nestjs/common';
import { AiController } from './ai.controller';
import { AiService } from './ai.service';
import { LlmProviderService } from './llm-provider.service';
import { LexemesModule } from '../lexemes/lexemes.module';

@Module({
  imports: [LexemesModule],
  controllers: [AiController],
  providers: [AiService, LlmProviderService],
  exports: [AiService]
})
export class AiModule {}
