import type { ListWordsQuery } from '@lexnet/shared-types';
import { Transform, Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

const WORD_FAMILIARITY_LEVELS = [1, 2, 3, 4] as const;
const WORDS_SORT_OPTIONS = ['latest', 'alphabetical'] as const;

const trimQueryString = ({ value }: { value: unknown }) => {
  if (typeof value !== 'string') {
    return value;
  }

  const trimmed = value.trim();
  return trimmed.length === 0 ? undefined : trimmed;
};

export class ListWordsQueryDto implements ListWordsQuery {
  @IsOptional()
  @IsString()
  @MaxLength(120)
  @Transform(trimQueryString)
  q?: string;

  @IsOptional()
  @Type(() => Number)
  @IsIn(WORD_FAMILIARITY_LEVELS)
  familiarity?: 1 | 2 | 3 | 4;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  pageSize?: number;

  @IsOptional()
  @IsIn(WORDS_SORT_OPTIONS)
  sort?: 'latest' | 'alphabetical';
}
