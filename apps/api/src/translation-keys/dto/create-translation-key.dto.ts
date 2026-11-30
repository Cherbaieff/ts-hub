import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  ArrayNotEmpty,
  IsArray,
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
} from 'class-validator';

export class CreateTranslationKeyDto {
  @ApiProperty({
    description: 'Path segments of the translation key.',
    example: ['buttons', 'save'],
    type: [String],
  })
  @IsArray()
  @ArrayNotEmpty()
  @IsString({ each: true })
  @IsNotEmpty({ each: true })
  @Matches(/\S/, {
    each: true,
    message: 'Path segments cannot contain only whitespace.',
  })
  path: string[];

  @ApiProperty({
    description: 'English translation text.',
    example: 'Save',
  })
  @Matches(/\S/, {
    message: 'Translation text cannot contain only whitespace.',
  })
  @IsNotEmpty()
  @IsString()
  text: string;

  @ApiPropertyOptional({
    description:
      'Set to true to proceed even though a similar (near-duplicate) key already exists in this file.',
    example: false,
  })
  @IsOptional()
  @IsBoolean()
  confirmSimilar?: boolean;
}
