import { Module } from '@nestjs/common';
import { SpeakingsController } from './speakings.controller';
import { SpeakingsService } from './speakings.service';
import { AiModule } from '../ai/ai.module';

@Module({
  imports: [AiModule],
  controllers: [SpeakingsController],
  providers: [SpeakingsService],
  exports: [SpeakingsService]
})
export class SpeakingsModule {}
