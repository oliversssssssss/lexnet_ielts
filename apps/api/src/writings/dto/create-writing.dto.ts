import { IsOptional, IsString, MinLength } from 'class-validator';

export class CreateWritingDto {
  @IsString() @MinLength(1)
  title!: string;

  @IsOptional() @IsString()
  promptText?: string;

  @IsString() @MinLength(1)
  responseText!: string;

  @IsOptional() @IsString()
  notes?: string;
}
