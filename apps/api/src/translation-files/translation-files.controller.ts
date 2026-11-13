import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import {
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { TranslationFilesService } from './translation-files.service';
import { CreateTranslationFileDto } from './dto/create-translation-file.dto';
import { TranslationFileResponseDto } from './dto/translation-file-response.dto';

@ApiTags('Translation Files')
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
  @ApiParam({
    name: 'slug',
    description: 'Unique slug of the project.',
    example: 'dcr-ui',
  })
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
    name: 'slug',
    description: 'Unique slug of the project.',
    example: 'dcr-ui',
  })
  @Get()
  async findAll(@Param('slug') slug: string) {
    return this.translationFilesService.findAll(slug);
  }
}
