import { ApiProperty } from '@nestjs/swagger';
import { ChangeType } from '../utils/compare-translations';

export class TranslationChangeDto {
  @ApiProperty({
    example: 'en-US',
    description: 'Locale code this change applies to.',
  })
  locale: string;

  @ApiProperty({
    type: [String],
    example: ['button', 'save'],
    description:
      'Exact path segments of the translation key. Segments are never split on dots.',
  })
  path: string[];

  @ApiProperty({
    enum: ChangeType,
    example: ChangeType.MODIFIED,
    description:
      'Kind of difference between the Draft and the Published snapshot.',
  })
  type: ChangeType;

  @ApiProperty({
    example: 'Save',
    description: 'Value currently in the Published snapshot, if any.',
    required: false,
  })
  publishedValue?: string;

  @ApiProperty({
    example: 'Save changes',
    description: 'Value currently in the Draft, if any.',
    required: false,
  })
  draftValue?: string;
}
