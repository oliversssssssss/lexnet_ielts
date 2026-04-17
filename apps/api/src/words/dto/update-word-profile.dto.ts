import type { UpdateWordProfileInput } from '@lexnet/shared-types';
import { Transform } from 'class-transformer';
import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';

const WORD_FAMILIARITY_LEVELS = [1, 2, 3, 4] as const;

const normalizeNullableString = ({ value }: { value: unknown }) => {
  if (value === null) {
    return null;
  }

  if (typeof value !== 'string') {
    return value;
  }

  const trimmed = value.trim();
  return trimmed.length === 0 ? null : trimmed;
};

export class UpdateWordProfileDto implements UpdateWordProfileInput {
  @IsOptional()
  @IsIn(WORD_FAMILIARITY_LEVELS)
  familiarity?: 1 | 2 | 3 | 4;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  @Transform(normalizeNullableString)
  statusNote?: string | null;
}
