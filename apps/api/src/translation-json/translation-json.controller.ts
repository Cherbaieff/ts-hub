import {
  Controller,
  Get,
  Header,
  Param,
  ParseEnumPipe,
  Query,
  Res,
} from '@nestjs/common';
import type { Response } from 'express';
import { TranslationJsonExportService } from './services/translation-json-export/translation-json-export.service';
import { LocaleCode } from 'src/common/types/locale';
import {
  ApiBadRequestResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';

@ApiTags('Translation JSON')
@Controller('projects/:slug/files/:namespace')
export class TranslationJsonController {
  constructor(
    private readonly translationJsonExportService: TranslationJsonExportService,
  ) {}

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
  @Get('preview')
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
  @Get('export')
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
