import { PaginationMetaDto } from './pagination-meta-response.dto';

export class PaginationResponseDto<T> {
  data: T[];
  meta: PaginationMetaDto;
}
