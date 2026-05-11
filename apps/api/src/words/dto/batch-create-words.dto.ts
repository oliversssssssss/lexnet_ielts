import { Transform } from 'class-transformer';
import { IsOptional, IsString, MaxLength } from 'class-validator';

export class BatchCreateWordsDto {
  @IsString()
  @MaxLength(50000)
  words!: string;

  @IsOptional()
  @IsString()
  @MaxLength(16)
  language?: string;
}

export class BatchCreateWordsResult {
  created: Array<{
    id: string;
    lemma: string;
    lexemeId: string;
    familiarity: number;
  }> = [];
  skipped: Array<{
    lemma: string;
    reason: string;
  }> = [];
  errors: Array<{
    lemma: string;
    error: string;
  }> = [];
  totalSubmitted = 0;
  totalCreated = 0;
  totalSkipped = 0;
  totalErrors = 0;
}
