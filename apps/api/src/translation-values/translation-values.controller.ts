import {
  Body,
  Controller,
  Param,
  ParseEnumPipe,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { TranslationValuesService } from './translation-values.service';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiInternalServerErrorResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { CreateTranslationValueDto } from './dto/create-translation-value.dto';
import { TranslationValueResponseDto } from './dto/translation-value-response.dto';
import { UpdateTranslationValueDto } from './dto/update-translation-value.dto';

@ApiTags('Translation Values')
@ApiParam({
  name: 'translationKeyId',
  description: 'Translation key ID',
  required: true,
  example: 10,
})
@Controller('translation-keys/:translationKeyId/values')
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

  @ApiOperation({
    summary: 'Update a translation value',
    description:
      'Updates the text of an existing translation value for the specified locale.',
  })
  @ApiOkResponse({
    description: 'Translation value updated successfully.',
    type: TranslationValueResponseDto,
  })
  @ApiBadRequestResponse({
    description:
      'Invalid translation key ID, unsupported locale, or invalid request body.',
  })
  @ApiInternalServerErrorResponse({
    description: 'Supported locale is not configured in the database.',
  })
  @ApiNotFoundResponse({
    description: 'Translation key or translation value was not found.',
  })
  @ApiParam({
    name: 'locale',
    description: 'Locale code of the translation value to update.',
    enum: ['en-US', 'es-US', 'ar-SA'],
    example: 'es-US',
    required: true,
  })
  @Patch(':locale')
  async update(
    @Param('translationKeyId', ParseIntPipe) translationKeyId: number,
    @Param('locale', new ParseEnumPipe(['en-US', 'es-US', 'ar-SA']))
    locale: string,
    @Body() updateTranslationValueDto: UpdateTranslationValueDto,
  ) {
    return this.translationValuesService.update(
      translationKeyId,
      locale,
      updateTranslationValueDto,
    );
  }
}
