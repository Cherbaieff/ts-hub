import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
} from '@nestjs/common';
import { TranslationKeysService } from './translation-keys.service';
import { CreateTranslationKeyDto } from './dto/create-translation-key.dto';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiInternalServerErrorResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { TranslationKeyResponseDto } from './dto/translation-key-response.dto';
import { FindTranslationKeysQueryDto } from './dto/find-translation-keys-query.dto';
import { TranslationKeysListResponseDto } from './dto/translation-keys-list-response.dto';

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

  @ApiOperation({
    summary: 'Get translation keys for a specific translation file',
    description:
      'Retrieves a paginated list of active translation keys for the specified translation file, including their translations. Supports case-insensitive search by key path.',
  })
  @ApiOkResponse({
    description: 'Paginated translation keys retrieved successfully.',
    type: TranslationKeysListResponseDto,
  })
  @ApiNotFoundResponse({
    description: 'The specified translation file was not found.',
  })
  @ApiBadRequestResponse({
    description: 'Invalid translation file ID or query parameters.',
  })
  @ApiQuery({
    type: FindTranslationKeysQueryDto,
  })
  @Get()
  async findAll(
    @Param('translationFileId', ParseIntPipe) translationFileId: number,
    @Query() query: FindTranslationKeysQueryDto,
  ) {
    return this.translationKeysService.findAll(translationFileId, query);
  }
}
