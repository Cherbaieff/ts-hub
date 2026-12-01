import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  Matches,
  MinLength,
} from 'class-validator';
import { LocaleCode } from 'src/common/types/locale';

export enum ImportMode {
  NEW_FILE = 'new-file',
  ADD_LANGUAGE = 'add-language',
}

export class ImportTranslationJsonDto {
  @ApiProperty({
    description: 'Import operation.',
    enum: ImportMode,
  })
  @IsEnum(ImportMode)
  mode: ImportMode;

  @ApiProperty({
    description: 'Translation file namespace.',
    example: 'translations',
    minLength: 2,
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  @Matches(/\S/, {
    message: 'File name cannot contain only whitespace.',
  })
  namespace: string;

  @ApiProperty({
    description: 'Translation locale code.',
    enum: LocaleCode,
  })
  @IsEnum(LocaleCode)
  locale: LocaleCode;

  @ApiProperty({
    description: 'Nested translation JSON.',
    type: 'object',
    additionalProperties: true,
  })
  @IsObject()
  @IsNotEmpty()
  translations: Record<string, unknown>;

  @ApiPropertyOptional({
    description: 'Preview without saving (add-language only).',
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  dryRun?: boolean;
}
