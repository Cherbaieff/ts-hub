import { ApiProperty } from '@nestjs/swagger';

export class TranslationValueResponseDto {
  @ApiProperty({ example: 101 })
  id: number;

  @ApiProperty({ example: 'Save' })
  text: string;

  @ApiProperty({
    example: 'en-US',
    enum: ['en-US', 'es-US', 'ar-SA'],
  })
  locale: 'en-US' | 'es-US' | 'ar-SA';
}

export class TranslationKeyResponseDto {
  @ApiProperty({
    example: 1,
    description: 'Unique identifier of the translation key.',
  })
  id: number;

  @ApiProperty({
    example: 1,
    description: 'Unique identifier of the translation file.',
  })
  translationFileId: number;

  @ApiProperty({
    description: 'Path segments of the translation key.',
    type: [String],
    example: ['buttons', 'save'],
  })
  path: string[];

  @ApiProperty({
    description: 'Translations associated with the key.',
    type: () => TranslationValueResponseDto,
    isArray: true,
  })
  translationValues: TranslationValueResponseDto[];
}
