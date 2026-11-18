import { Body, Controller, Param, ParseIntPipe, Post } from '@nestjs/common';
import { TranslationKeysService } from './translation-keys.service';
import { CreateTranslationKeyDto } from './dto/create-translation-key.dto';
import {
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiInternalServerErrorResponse,
  ApiNotFoundResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { TranslationKeyResponseDto } from './dto/translation-key-response.dto';

@ApiTags('Translation Keys')
@ApiParam({
  name: 'translationFileId',
  description: 'ID of the translation file.',
  example: 10,
})
@Controller('translation-files/:translationFileId/keys')
export class TranslationFileKeysController {
  constructor(
    private readonly translationKeysService: TranslationKeysService,
  ) {}

  @ApiOperation({
    summary: 'Create a translation key',
    description:
      'Creates a new translation key in the specified translation file and automatically creates its English (en-US) translation.',
  })
  @ApiCreatedResponse({
    description:
      'Translation key and its English translation created successfully.',
    type: TranslationKeyResponseDto,
  })
  @ApiNotFoundResponse({
    description: 'The specified translation file was not found.',
  })
  @ApiInternalServerErrorResponse({
    description: 'An internal server error occurred.',
  })
  @ApiConflictResponse({
    description:
      'A translation key with the same path already exists in this file.',
  })
  @Post()
  create(
    @Param('translationFileId', ParseIntPipe) translationFileId: number,
    @Body() createTranslationKeyDto: CreateTranslationKeyDto,
  ) {
    return this.translationKeysService.create(
      translationFileId,
      createTranslationKeyDto,
    );
  }
}
