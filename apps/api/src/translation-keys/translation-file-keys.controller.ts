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
  ApiCreatedResponse,
  ApiExtraModels,
  ApiInternalServerErrorResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
  getSchemaPath,
} from '@nestjs/swagger';
import { TranslationKeyResponseDto } from './dto/translation-key-response.dto';
import { FindTranslationKeysQueryDto } from './dto/find-translation-keys-query.dto';
import { TranslationKeysListResponseDto } from './dto/translation-keys-list-response.dto';
import { SimilarKeyExistsResponseDto } from './dto/similar-key-exists-response.dto';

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
      'Creates a new translation key in the specified translation file and automatically creates its English (en-US) translation. ' +
      'If a near-duplicate key (same letters/digits, ignoring case and punctuation) already exists in this file, the request is ' +
      'rejected with a 409 unless `confirmSimilar: true` is set in the request body.',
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
  @ApiExtraModels(SimilarKeyExistsResponseDto)
  @ApiResponse({
    status: 409,
    description:
      'Either a translation key with the exact same path already exists in this file, or a similar ' +
      '(near-duplicate) key exists in this file and `confirmSimilar` was not set to `true`.',
    schema: {
      oneOf: [{ $ref: getSchemaPath(SimilarKeyExistsResponseDto) }],
    },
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
  @Get()
  async findAll(
    @Param('translationFileId', ParseIntPipe) translationFileId: number,
    @Query() query: FindTranslationKeysQueryDto,
  ) {
    return this.translationKeysService.findAll(translationFileId, query);
  }
}
