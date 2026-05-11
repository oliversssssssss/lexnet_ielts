import { Module } from '@nestjs/common';
import { RelationsRepository } from './relations.repository';
import { RelationsService } from './relations.service';
import { WordNetService } from './word-net.service';
import { WordNetController } from './word-net.controller';

@Module({
  controllers: [WordNetController],
  providers: [RelationsRepository, RelationsService, WordNetService],
  exports: [RelationsService, WordNetService]
})
export class RelationsModule {}
