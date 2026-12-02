import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
} from '@nestjs/common';
import {
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { PublicationService } from './services/publication.service';
import { PublicationCompareService } from './services/publication-compare.service';
import { PublishResponseDto } from './dto/publish-response.dto';
import { ChangesResponseDto } from './dto/changes-response.dto';

@ApiTags('Publication')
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
@Controller('projects/:slug/files/:namespace')
export class PublicationController {
  constructor(
    private readonly publicationService: PublicationService,
    private readonly publicationCompareService: PublicationCompareService,
  ) {}

  @ApiOperation({
    summary: 'Publish a translation file',
    description:
      'Builds one JSON snapshot per locale from the active Draft keys and values, and replaces the Published snapshot for each locale (matched by translation file + locale). Locales no longer present in the Draft have their snapshot removed. There is no publication history: republishing always overwrites, it never creates a new version.',
  })
  @ApiOkResponse({
    type: PublishResponseDto,
    description: 'Translation file published successfully.',
  })
  @ApiNotFoundResponse({
    description: 'Project or translation file not found.',
  })
  @HttpCode(HttpStatus.OK)
  @Post('publish')
  async publishTranslations(
    @Param('slug') slug: string,
    @Param('namespace') namespace: string,
  ) {
    return this.publicationService.publishTranslations(slug, namespace);
  }

  @ApiOperation({
    summary: 'View unpublished changes',
    description:
      'Compares the current Draft against the latest Published snapshots, locale by locale, and returns every added, modified, or deleted path. Unchanged entries are omitted. Files that have never been published return status DRAFT with an empty change list rather than treating every Draft value as an addition.',
  })
  @ApiOkResponse({
    type: ChangesResponseDto,
    description:
      'Comparison between Draft and Published computed successfully.',
  })
  @ApiNotFoundResponse({
    description: 'Project or translation file not found.',
  })
  @Get('changes')
  async getUnpublishedChanges(
    @Param('slug') slug: string,
    @Param('namespace') namespace: string,
  ) {
    return this.publicationCompareService.getChanges(slug, namespace);
  }
}
