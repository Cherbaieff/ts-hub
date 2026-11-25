import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
} from '@nestjs/common';
import { TranslationKeysService } from './translation-keys.service';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { TranslationKeyResponseDto } from './dto/translation-key-response.dto';
import { UpdateTranslationKeyDto } from './dto/update-translation-key.dto';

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

  @ApiOperation({
    summary: 'Update a translation key',
    description:
      'Updates the path of an existing translation key by its unique identifier. Associated translations remain unchanged.',
  })
  @ApiOkResponse({
    description: 'Translation key updated successfully',
    type: TranslationKeyResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'Invalid translation key ID or request body.',
  })
  @ApiNotFoundResponse({
    description: 'Translation key was not found or has been archived.',
  })
  @ApiConflictResponse({
    description:
      'A translation key with the same path already exists in this file.',
  })
  @ApiParam({
    name: 'id',
    description: 'Unique identifier of the translation key.',
    type: Number,
    example: 1,
  })
  @Patch(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateTranslationKeyDto: UpdateTranslationKeyDto,
  ) {
    return this.translationKeysService.update(id, updateTranslationKeyDto);
  }

  @ApiOperation({
    summary: 'Archive a translation key',
    description:
      'Archives an existing translation key by its unique identifier using soft deletion. The key and its associated translations remain stored in the database.',
  })
  @ApiNoContentResponse({
    description: 'Translation key archived successfully.',
  })
  @ApiBadRequestResponse({
    description: 'Invalid translation key ID.',
  })
  @ApiNotFoundResponse({
    description: 'Translation key was not found or has already been archived.',
  })
  @ApiParam({
    name: 'id',
    description: 'Unique identifier of the translation key.',
    type: Number,
    example: 1,
  })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':id')
  async delete(@Param('id', ParseIntPipe) id: number) {
    return this.translationKeysService.delete(id);
  }
}
