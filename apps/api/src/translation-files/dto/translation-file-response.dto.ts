import { ApiProperty } from '@nestjs/swagger';

export class TranslationFileResponseDto {
  @ApiProperty({
    example: 1,
    description: 'Unique identifier of the translation file.',
  })
  id: number;

  @ApiProperty({
    example: 'translation.json',
    description: 'Readable file name',
  })
  namespace: string;

  @ApiProperty({
    type: String,
    format: 'date-time',
    example: '2026-11-07T09:30:00.000Z',
    description: 'Timestamp when the project was created.',
  })
  createdAt: Date;

  @ApiProperty({
    type: String,
    format: 'date-time',
    example: '2026-11-07T09:40:00.000Z',
    description: 'Timestamp when the project was last updated.',
  })
  updatedAt: Date;
}
