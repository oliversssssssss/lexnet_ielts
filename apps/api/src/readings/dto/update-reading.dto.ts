import { IsOptional, IsString, MinLength } from 'class-validator';

export class UpdateReadingDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  title?: string;

  @IsOptional()
  @IsString()
  @MinLength(1)
  sourceText?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}
