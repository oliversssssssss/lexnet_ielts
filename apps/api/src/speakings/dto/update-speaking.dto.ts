import { IsOptional, IsString, MinLength } from 'class-validator';

export class UpdateSpeakingDto {
  @IsOptional() @IsString() @MinLength(1)
  title?: string;

  @IsOptional() @IsString()
  transcriptText?: string;

  @IsOptional() @IsString()
  notes?: string;
}
