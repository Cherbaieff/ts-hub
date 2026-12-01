import {
  Body,
  Controller,
  Get,
  Header,
  HttpCode,
  HttpStatus,
  Param,
  ParseEnumPipe,
  Post,
  Query,
  Res,
} from '@nestjs/common';
import type { Response } from 'express';
import { TranslationJsonExportService } from './services/translation-json-export/translation-json-export.service';
import { LocaleCode } from 'src/common/types/locale';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiExtraModels,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiPayloadTooLargeResponse,
  ApiQuery,
  ApiTags,
  getSchemaPath,
} from '@nestjs/swagger';
import { ImportTranslationJsonDto } from './dto/import-translation-json.dto';
import { TranslationJsonImportService } from './services/translation-json-import/translation-json-import.service';
import { ImportNewFileResponseDto } from './dto/import-new-file-response.dto';
import { ImportLanguageResponseDto } from './dto/import-language-response.dto';

@ApiTags('Translation JSON')
@Controller('projects/:slug/files')
export class TranslationJsonController {
  constructor(
    private readonly translationJsonExportService: TranslationJsonExportService,
    private readonly tranlsationJsonImportService: TranslationJsonImportService,
  ) {}

  @ApiOperation({
    summary: 'Import translations from JSON',
    description:
      'Creates a new translation file or adds translations to an existing file depending on the import mode.',
  })
  @ApiExtraModels(ImportNewFileResponseDto, ImportLanguageResponseDto)
  @ApiOkResponse({
    description: 'JSON import result, depending on import mode.',
    schema: {
      oneOf: [
        { $ref: getSchemaPath(ImportNewFileResponseDto) },
        { $ref: getSchemaPath(ImportLanguageResponseDto) },
      ],
    },
  })
  @ApiBadRequestResponse({
    description: 'Invalid locale, import mode, or translation JSON.',
  })
  @ApiConflictResponse({
    description: 'Translation file namespace already exists in this project.',
  })
  @ApiNotFoundResponse({
    description: 'Project or translation file not found.',
  })
  @ApiPayloadTooLargeResponse({
    description: 'Import JSON exceeds the allowed request size.',
  })
  @HttpCode(HttpStatus.OK)
  @Post('import')
  async importTranslationJson(
    @Param('slug') slug: string,
    @Body() importTranslationJsonDto: ImportTranslationJsonDto,
  ) {
    return this.tranlsationJsonImportService.importTranslationJson(
      slug,
      importTranslationJsonDto,
    );
  }

  @ApiOperation({
    summary: 'Preview translation file as JSON',
    description:
      'Returns active translation keys and values as nested JSON for a specific locale.',
  })
  @ApiOkResponse({
    description: 'Translation JSON generated successfully.',
    content: {
      'application/json': {
        schema: {
          type: 'object',
          additionalProperties: true,
        },
      },
    },
  })
  @ApiBadRequestResponse({
    description: 'Invalid locale or request parameters.',
  })
  @ApiNotFoundResponse({
    description: 'Project or translation file not found.',
  })
  @ApiQuery({
    name: 'locale',
    enum: LocaleCode,
    required: true,
  })
  @Get(':namespace/preview')
  async previewTranslationJson(
    @Param('slug') slug: string,
    @Param('namespace') namespace: string,
    @Query('locale', new ParseEnumPipe(LocaleCode)) locale: LocaleCode,
  ) {
    return this.translationJsonExportService.buildTranslationJson(
      slug,
      namespace,
      locale,
    );
  }

  @ApiOperation({
    summary: 'Export translation file as JSON',
    description:
      'Exports active translation keys and values for a specific locale.',
  })
  @ApiOkResponse({
    description: 'Translation JSON generated successfully.',
    headers: {
      'Content-Disposition': {
        description:
          'Indicates that the response should be downloaded as a file.',
        schema: {
          type: 'string',
          example: 'attachment; filename="translation.json"',
        },
      },
    },
    content: {
      'application/json': {
        schema: {
          type: 'object',
          additionalProperties: true,
        },
      },
    },
  })
  @ApiBadRequestResponse({
    description: 'Invalid locale or request parameters.',
  })
  @ApiNotFoundResponse({
    description: 'Project or translation file not found.',
  })
  @ApiQuery({
    name: 'locale',
    enum: LocaleCode,
    required: true,
  })
  @Get(':namespace/export')
  @Header('Content-Type', 'application/json; charset=utf-8')
  async exportTranslationJson(
    @Param('slug') slug: string,
    @Param('namespace') namespace: string,
    @Query('locale', new ParseEnumPipe(LocaleCode)) locale: LocaleCode,
    @Res({ passthrough: true }) response: Response,
  ) {
    response.setHeader(
      'Content-Disposition',
      `attachment; filename="${namespace}.json"`,
    );

    return this.translationJsonExportService.buildTranslationJson(
      slug,
      namespace,
      locale,
    );
  }
}
