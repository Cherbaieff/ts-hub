import { ApiProperty } from '@nestjs/swagger';
import {
  ArrayNotEmpty,
  IsArray,
  IsNotEmpty,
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
}
