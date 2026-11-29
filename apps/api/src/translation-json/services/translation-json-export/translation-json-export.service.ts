import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { LocaleCode } from 'src/common/types/locale';
import { PrismaService } from 'src/prisma/prisma.service';
import { TranslationFilesService } from 'src/translation-files/translation-files.service';
import {
  buildJsonExport,
  JsonObject,
} from 'src/translation-json/utils/build-json-export';

@Injectable()
export class TranslationJsonExportService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly translationFilesService: TranslationFilesService,
  ) {}

  private async getTranslationEntries(
    slug: string,
    namespace: string,
    locale: LocaleCode,
  ) {
    const existingTranslationFile = await this.translationFilesService.findOne(
      slug,
      namespace,
    );

    const existingLocale = await this.prismaService.locale.findUnique({
      where: { code: locale },
    });

    if (!existingLocale) {
      throw new InternalServerErrorException(
        'Supported locale is not configured in the database.',
      );
    }

    return await this.prismaService.translationKey.findMany({
      where: {
        translationFileId: existingTranslationFile.id,
        deletedAt: null,
      },
      select: {
        translationValues: {
          where: { localeId: existingLocale.id },
          select: {
            text: true,
          },
        },
        path: true,
      },
    });
  }

  async buildTranslationJson(
    slug: string,
    namespace: string,
    locale: LocaleCode,
  ): Promise<JsonObject> {
    const translationKeyValueResult = await this.getTranslationEntries(
      slug,
      namespace,
      locale,
    );

    return buildJsonExport(translationKeyValueResult);
  }
}
