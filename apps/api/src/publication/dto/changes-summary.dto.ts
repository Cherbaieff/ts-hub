import { ApiProperty } from '@nestjs/swagger';

export class ChangesSummaryDto {
  @ApiProperty({
    example: 1,
    description: 'Number of paths that exist in Draft but not in Published.',
  })
  added: number;

  @ApiProperty({
    example: 1,
    description: 'Number of paths that exist in both but whose text differs.',
  })
  modified: number;

  @ApiProperty({
    example: 1,
    description: 'Number of paths that exist in Published but not in Draft.',
  })
  deleted: number;
}
