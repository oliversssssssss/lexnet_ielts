import { Module } from '@nestjs/common';
import { RelationsModule } from '../relations/relations.module';
import { ReadingsController } from './readings.controller';
import { ReadingsService } from './readings.service';

@Module({
  imports: [RelationsModule],
  controllers: [ReadingsController],
  providers: [ReadingsService],
  exports: [ReadingsService]
})
export class ReadingsModule {}
