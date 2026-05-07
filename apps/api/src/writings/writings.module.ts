import { Module } from '@nestjs/common';
import { WritingsController } from './writings.controller';
import { WritingsService } from './writings.service';
import { AiModule } from '../ai/ai.module';

@Module({
  imports: [AiModule],
  controllers: [WritingsController],
  providers: [WritingsService],
  exports: [WritingsService]
})
export class WritingsModule {}
