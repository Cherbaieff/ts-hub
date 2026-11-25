import { Body, Controller, Param, ParseIntPipe, Post } from '@nestjs/common';
import { TranslationValuesService } from './translation-values.service';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiInternalServerErrorResponse,
  ApiNotFoundResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { CreateTranslationValueDto } from './dto/create-translation-value.dto';
import { TranslationValueResponseDto } from './dto/translation-value-response.dto';

@ApiTags('Translation Values')
@ApiParam({
  name: 'translationKeyId',
  description: 'Translation key ID',
  required: true,
  example: 10,
})
@Controller('translation-values/:translationKeyId/values')
export class TranslationValuesController {
  constructor(
    private readonly translationValuesService: TranslationValuesService,
  ) {}

  @ApiOperation({
    summary: 'Create a translation value',
    description:
      'Creates a translation for an existing translation key and the specified locale.',
  })
  @ApiCreatedResponse({
    description: 'Translation value created successfully.',
    type: TranslationValueResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'Invalid translation key ID or request body.',
  })
  @ApiNotFoundResponse({
    description: 'Translation key was not found or has been archived.',
  })
  @ApiConflictResponse({
    description: 'A translation for this locale already exists.',
  })
  @ApiInternalServerErrorResponse({
    description: 'Supported locale is not configured in the database.',
  })
  @Post()
  async create(
    @Param('translationKeyId', ParseIntPipe) translationKeyId: number,
    @Body() createTranslationValueDto: CreateTranslationValueDto,
  ) {
    return this.translationValuesService.create(
      translationKeyId,
      createTranslationValueDto,
    );
  }
}
