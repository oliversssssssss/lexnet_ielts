import type { CreateWordInput } from '@lexnet/shared-types';
import { Transform } from 'class-transformer';
import { IsBoolean, IsIn, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

const WORD_FAMILIARITY_LEVELS = [1, 2, 3, 4] as const;

const trimOrUndefined = ({ value }: { value: unknown }) => {
  if (typeof value !== 'string') {
    return value;
  }

  const trimmed = value.trim();
  return trimmed.length === 0 ? undefined : trimmed;
};

export class CreateWordDto implements CreateWordInput {
  @IsString()
  @MinLength(1)
  @MaxLength(120)
  @Transform(trimOrUndefined)
  lemma!: string;

  @IsOptional()
  @IsString()
  @MaxLength(16)
  @Transform(trimOrUndefined)
  language?: string;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  @Transform(trimOrUndefined)
  partOfSpeech?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  @Transform(trimOrUndefined)
  cefrLevel?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  @Transform(trimOrUndefined)
  notes?: string;

  @IsOptional()
  @IsIn(WORD_FAMILIARITY_LEVELS)
  familiarity?: 1 | 2 | 3 | 4;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  @Transform(trimOrUndefined)
  statusNote?: string;

  @IsOptional()
  @IsBoolean()
  requestEnrichment?: boolean;
}
