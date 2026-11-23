import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { PaginationQueryDto } from 'src/common/dto/pagination-query-request.dto';

export class FindTranslationKeysQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({
    description: 'Search translation keys by path.',
    example: 'validation',
  })
  @IsOptional()
  @IsString()
  search: string;
}
