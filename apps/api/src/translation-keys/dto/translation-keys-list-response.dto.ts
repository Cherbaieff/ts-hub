import { ApiProperty } from '@nestjs/swagger';
import { TranslationKeyResponseDto } from './translation-key-response.dto';
import { PaginationResponseDto } from 'src/common/dto/paginated-response.dto';

export class TranslationKeysListResponseDto extends PaginationResponseDto<TranslationKeyResponseDto> {
  @ApiProperty({
    description: 'List of translation keys.',
    type: () => TranslationKeyResponseDto,
    isArray: true,
  })
  declare data: TranslationKeyResponseDto[];
}
