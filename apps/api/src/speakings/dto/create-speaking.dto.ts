import { IsOptional, IsString, MinLength } from 'class-validator';

export class CreateSpeakingDto {
  @IsString() @MinLength(1)
  title!: string;

  @IsOptional() @IsString()
  promptText?: string;

  @IsOptional() @IsString()
  transcriptText?: string;

  @IsOptional() @IsString()
  notes?: string;
}
