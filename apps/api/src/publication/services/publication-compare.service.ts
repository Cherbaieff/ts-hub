import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { TranslationFilesService } from 'src/translation-files/translation-files.service';
import { PublicationStatus } from 'src/common/types/publication-status';
import {
  compareTranslationState,
  derivePublicationStatus,
  summarizeChanges,
  TranslationChange,
} from '../utils/compare-translations';
import {
  fetchDraftEntriesByLocale,
  fetchPublishedEntriesByLocale,
} from '../utils/fetch-translation-state';

export interface ChangesResult {
  status: PublicationStatus;
  summary: { added: number; modified: number; deleted: number };
  changes: TranslationChange[];
}

@Injectable()
export class PublicationCompareService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly translationFileService: TranslationFilesService,
  ) {}

  async getChanges(slug: string, namespace: string): Promise<ChangesResult> {
    const translationFile = await this.translationFileService.findOne(
      slug,
      namespace,
    );

    if (!translationFile.publishedAt) {
      return {
        status: PublicationStatus.DRAFT,
        summary: { added: 0, modified: 0, deleted: 0 },
        changes: [],
      };
    }

    const [draftByLocale, publishedByLocale] = await Promise.all([
      fetchDraftEntriesByLocale(this.prismaService, translationFile.id),
      fetchPublishedEntriesByLocale(this.prismaService, translationFile.id),
    ]);

    const changes = compareTranslationState(draftByLocale, publishedByLocale);

    return {
      status: derivePublicationStatus(true, changes),
      summary: summarizeChanges(changes),
      changes,
    };
  }
}
