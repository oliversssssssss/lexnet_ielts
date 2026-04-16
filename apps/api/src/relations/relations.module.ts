import { Module } from '@nestjs/common';
import { RelationsRepository } from './relations.repository';
import { RelationsService } from './relations.service';

@Module({
  providers: [RelationsRepository, RelationsService],
  exports: [RelationsService]
})
export class RelationsModule {}
