import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import {
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { TranslationFilesService } from './translation-files.service';
import { CreateTranslationFileDto } from './dto/create-translation-file.dto';
import { TranslationFileResponseDto } from './dto/translation-file-response.dto';
import { UpdateTranslationFileDto } from './dto/update-translation-file.dto';

@ApiTags('Translation Files')
@ApiParam({
  name: 'slug',
  description: 'Unique slug of the project.',
  example: 'dcr-ui',
})
@Controller('projects/:slug/files')
export class TranslationFilesController {
  constructor(
    private readonly translationFilesService: TranslationFilesService,
  ) {}

  @ApiOperation({
    summary: 'Create a new translation file',
    description:
      'Creates a new translation file within a specific project. The project is identified by its unique slug.',
  })
  @ApiCreatedResponse({ type: TranslationFileResponseDto })
  @ApiNotFoundResponse({ description: 'Project not found' })
  @ApiConflictResponse({ description: 'Translation file already exists' })
  @Post()
  async create(
    @Param('slug') slug: string,
    @Body() createTranslationFileDto: CreateTranslationFileDto,
  ) {
    return this.translationFilesService.create(slug, createTranslationFileDto);
  }

  @ApiOperation({
    summary: 'Get a translation file',
    description:
      'Retrieves a translation file by its namespace within the specified project.',
  })
  @ApiOkResponse({
    type: TranslationFileResponseDto,
    description: 'Translation file retrieved successfully.',
  })
  @ApiNotFoundResponse({
    description: 'Project or translation file not found.',
  })
  @ApiParam({
    name: 'slug',
    description: 'Unique slug of the project.',
    example: 'dcr-ui',
  })
  @ApiParam({
    name: 'namespace',
    description: 'Namespace of the translation file (without .json).',
    example: 'translation',
  })
  @Get(':namespace')
  async findOne(
    @Param('slug') slug: string,
    @Param('namespace') namespace: string,
  ) {
    return this.translationFilesService.findOne(slug, namespace);
  }

  @ApiOperation({
    summary: 'Get all translation files',
    description:
      'Returns all translation files belonging to the specified project, sorted by namespace in ascending order. Returns an empty array if the project has no files.',
  })
  @ApiOkResponse({
    type: [TranslationFileResponseDto],
    description: 'Files retrieved successfully',
  })
  @ApiNotFoundResponse({ description: 'Project not found' })
  @ApiParam({
    name: 'namespace',
    description: 'Namespace of the translation file.',
    example: 'translation.json',
  })
  @Get()
  async findAll(@Param('slug') slug: string) {
    return this.translationFilesService.findAll(slug);
  }

  @ApiOperation({
    summary: 'Update a translation file',
    description:
      'Renames a translation file within the specified project. The current namespace identifies the file, while the new namespace is provided in the request body.',
  })
  @ApiOkResponse({
    type: TranslationFileResponseDto,
    description: 'Translation file updated successfully.',
  })
  @ApiNotFoundResponse({
    description: 'Project or translation file not found.',
  })
  @ApiConflictResponse({ description: 'Translation file already exists' })
  @ApiParam({
    name: 'slug',
    description: 'Unique slug of the project.',
    example: 'dcr-ui',
  })
  @ApiParam({
    name: 'namespace',
    description: 'Namespace of the translation file (without .json).',
    example: 'translation',
  })
  @Patch(':namespace')
  async update(
    @Param('slug') slug: string,
    @Param('namespace') namespace: string,
    @Body() updateTranslationFileDto: UpdateTranslationFileDto,
  ) {
    return this.translationFilesService.update(
      slug,
      namespace,
      updateTranslationFileDto,
    );
  }

  @ApiOperation({
    summary: 'Delete a translation file',
    description:
      'Deletes a translation file by its namespace within the specified project.',
  })
  @ApiNoContentResponse({
    description: 'Translation file deleted successfully.',
  })
  @ApiNotFoundResponse({
    description: 'Project or translation file not found.',
  })
  @ApiParam({
    name: 'slug',
    description: 'Unique slug of the project.',
    example: 'dcr-ui',
  })
  @ApiParam({
    name: 'namespace',
    description: 'Namespace of the translation file (without .json).',
    example: 'translation',
  })
  @Delete(':namespace')
  async delete(
    @Param('slug') slug: string,
    @Param('namespace') namespace: string,
  ) {
    return this.translationFilesService.delete(slug, namespace);
  }
}
