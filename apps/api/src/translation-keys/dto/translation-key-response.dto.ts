import { ApiProperty } from '@nestjs/swagger';
import { TranslationValueResponseDto } from 'src/translation-values/dto/translation-value-response.dto';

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
