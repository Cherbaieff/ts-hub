import { ApiProperty } from '@nestjs/swagger';
import { PublicationStatus } from 'src/common/types/publication-status';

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

  @ApiProperty({
    enum: PublicationStatus,
    example: PublicationStatus.PUBLISHED,
    description:
      'DRAFT if never published, PUBLISHED if the Draft matches the latest Published snapshots, UNPUBLISHED_CHANGES otherwise.',
  })
  publicationStatus: PublicationStatus;

  @ApiProperty({
    type: String,
    format: 'date-time',
    example: '2026-12-03T12:00:00.000Z',
    description: 'Timestamp of the last successful publish, if any.',
    nullable: true,
  })
  publishedAt: Date | null;
}
