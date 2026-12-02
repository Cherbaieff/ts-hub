import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { TranslationFilesService } from 'src/translation-files/translation-files.service';
import {
  buildJsonExport,
  TranslationEntry,
} from 'src/translation-json/utils/build-json-export';
import { PublicationStatus } from 'src/common/types/publication-status';

@Injectable()
export class PublicationService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly translationFileService: TranslationFilesService,
  ) {}

  async publishTranslations(slug: string, namespace: string) {
    const existingTranslationFile = await this.translationFileService.findOne(
      slug,
      namespace,
    );

    return this.prismaService.$transaction(async (tx) => {
      // Reading the draft inside the same transaction as the writes keeps the
      // published snapshot consistent with the keys/values it was built from.
      // This is an MVP-level safeguard only: under Postgres' default READ
      // COMMITTED isolation it does not fully protect against another
      // transaction committing draft edits mid-publish (see final report for
      // the documented limitation).
      const translationKeys = await tx.translationKey.findMany({
        where: {
          translationFileId: existingTranslationFile.id,
          deletedAt: null,
        },
        include: {
          translationValues: {
            include: {
              locale: true,
            },
          },
        },
      });

      const translationsByLocaleId = new Map<number, TranslationEntry[]>();

      for (const key of translationKeys) {
        for (const value of key.translationValues) {
          const entries = translationsByLocaleId.get(value.localeId) ?? [];

          entries.push({
            path: key.path,
            translationValues: [{ text: value.text }],
          });

          translationsByLocaleId.set(value.localeId, entries);
        }
      }

      const publishedAt = new Date();
      const publishedLocaleIds = [...translationsByLocaleId.keys()];

      for (const [localeId, entries] of translationsByLocaleId) {
        const json = buildJsonExport(entries);

        await tx.publishedTranslation.upsert({
          where: {
            translationFileId_localeId: {
              translationFileId: existingTranslationFile.id,
              localeId,
            },
          },
          create: {
            translationFileId: existingTranslationFile.id,
            localeId,
            content: json,
            publishedAt,
          },
          update: {
            content: json,
            publishedAt,
          },
        });
      }

      // Locales that no longer have any active translation in the draft must
      // not keep a stale published snapshot around.
      await tx.publishedTranslation.deleteMany({
        where: {
          translationFileId: existingTranslationFile.id,
          localeId: { notIn: publishedLocaleIds },
        },
      });

      await tx.translationFile.update({
        where: {
          id: existingTranslationFile.id,
        },
        data: {
          publishedAt,
        },
      });

      return {
        fileId: existingTranslationFile.id,
        status: PublicationStatus.PUBLISHED,
        publishedAt,
        localesPublished: publishedLocaleIds.length,
      };
    });
  }
}
