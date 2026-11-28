import { ApiProperty } from '@nestjs/swagger';
import { PaginationMetaDto } from './pagination-meta-response.dto';

export class PaginationResponseDto<T> {
  data: T[];

  @ApiProperty({ type: () => PaginationMetaDto })
  meta: PaginationMetaDto;
}
