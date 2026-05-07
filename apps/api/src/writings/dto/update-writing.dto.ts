import { IsOptional, IsString, MinLength } from 'class-validator';

export class UpdateWritingDto {
  @IsOptional() @IsString() @MinLength(1)
  title?: string;

  @IsOptional() @IsString() @MinLength(1)
  responseText?: string;

  @IsOptional() @IsString()
  notes?: string;
}
