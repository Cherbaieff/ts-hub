import { ApiProperty } from '@nestjs/swagger';
import { PublicationStatus } from 'src/common/types/publication-status';

export class PublishResponseDto {
  @ApiProperty({
    example: 15,
    description: 'Unique identifier of the translation file.',
  })
  fileId: number;

  @ApiProperty({
    enum: PublicationStatus,
    example: PublicationStatus.PUBLISHED,
    description: 'Publication status of the file immediately after publish.',
  })
  status: PublicationStatus;

  @ApiProperty({
    type: String,
    format: 'date-time',
    example: '2026-12-03T12:00:00.000Z',
    description: 'Timestamp used consistently for every snapshot written.',
  })
  publishedAt: Date;

  @ApiProperty({
    example: 2,
    description:
      'Number of locales that received a published snapshot in this operation.',
  })
  localesPublished: number;
}
