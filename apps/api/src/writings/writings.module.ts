import { Module } from '@nestjs/common';
import { WritingsController } from './writings.controller';
import { WritingsService } from './writings.service';
import { AiModule } from '../ai/ai.module';
import { RelationsModule } from '../relations/relations.module';

@Module({
  imports: [AiModule, RelationsModule],
  controllers: [WritingsController],
  providers: [WritingsService],
  exports: [WritingsService]
})
export class WritingsModule {}
