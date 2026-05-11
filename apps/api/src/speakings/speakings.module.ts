import { Module } from '@nestjs/common';
import { SpeakingsController } from './speakings.controller';
import { SpeakingsService } from './speakings.service';
import { AiModule } from '../ai/ai.module';
import { RelationsModule } from '../relations/relations.module';

@Module({
  imports: [AiModule, RelationsModule],
  controllers: [SpeakingsController],
  providers: [SpeakingsService],
  exports: [SpeakingsService]
})
export class SpeakingsModule {}
