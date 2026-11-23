import { ApiProperty } from '@nestjs/swagger';

export class PaginationMetaDto {
  @ApiProperty({
    description: 'Current page number.',
    example: 2,
  })
  page: number;

  @ApiProperty({
    description: 'Maximum number of items per page.',
    example: 20,
  })
  limit: number;

  @ApiProperty({
    description: 'Total number of items matching the query.',
    example: 125,
  })
  total: number;

  @ApiProperty({
    description: 'Total number of pages.',
    example: 7,
  })
  totalPages: number;
}
