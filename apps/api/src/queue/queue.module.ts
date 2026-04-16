import { Module } from '@nestjs/common';
import { AiModule } from '../ai/ai.module';
import { QueueService } from './queue.service';

@Module({
  imports: [AiModule],
  providers: [QueueService],
  exports: [QueueService]
})
export class QueueModule {}
