import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { TranslationKeysService } from './translation-keys.service';
import {
  ApiBadRequestResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { TranslationKeyResponseDto } from './dto/translation-key-response.dto';

@ApiTags({
  name: 'Translation Keys',
})
@Controller('translation-keys')
export class TranslationKeysController {
  constructor(
    private readonly translationKeysService: TranslationKeysService,
  ) {}

  @ApiOperation({
    summary: 'Get a translation key by ID',
    description:
      'Retrieves a translation key by its unique identifier, including all associated translations and their locale codes. Archived translation keys are excluded.',
  })
  @ApiParam({
    name: 'id',
    description: 'Unique identifier of the translation key.',
    type: Number,
    example: 1,
  })
  @ApiOkResponse({
    description: 'Translation key retrieved successfully.',
    type: TranslationKeyResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'Invalid translation key ID.',
  })
  @ApiNotFoundResponse({
    description: 'Translation key was not found or has been archived.',
  })
  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.translationKeysService.findOne(id);
  }
}
