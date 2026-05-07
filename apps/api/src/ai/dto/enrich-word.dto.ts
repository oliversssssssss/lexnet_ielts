import { IsOptional, IsString, MinLength } from 'class-validator';

export class EnrichWordDto {
  @IsString()
  @MinLength(1)
  lemma!: string;

  @IsOptional()
  @IsString()
  language?: string;

  @IsOptional()
  @IsString()
  partOfSpeech?: string;

  @IsOptional()
  @IsString()
  cefrLevel?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}
