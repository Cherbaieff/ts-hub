import { ApiProperty } from '@nestjs/swagger';
import { PublicationStatus } from 'src/common/types/publication-status';
import { ChangesSummaryDto } from './changes-summary.dto';
import { TranslationChangeDto } from './translation-change.dto';

export class ChangesResponseDto {
  @ApiProperty({
    enum: PublicationStatus,
    example: PublicationStatus.UNPUBLISHED_CHANGES,
    description: 'Publication status derived from the same comparison.',
  })
  status: PublicationStatus;

  @ApiProperty({ type: ChangesSummaryDto })
  summary: ChangesSummaryDto;

  @ApiProperty({
    type: [TranslationChangeDto],
    description: 'Unchanged entries are never included.',
  })
  changes: TranslationChangeDto[];
}
