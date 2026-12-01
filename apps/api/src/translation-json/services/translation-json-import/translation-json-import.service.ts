import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/client';
import { LocaleCode } from 'src/common/types/locale';
import { PrismaService } from 'src/prisma/prisma.service';
import { ProjectsService } from 'src/projects/projects.service';
import { TranslationFilesService } from 'src/translation-files/translation-files.service';
import {
  ImportMode,
  ImportTranslationJsonDto,
} from 'src/translation-json/dto/import-translation-json.dto';
import { flattenTranslationJson } from 'src/translation-json/utils/flatten-translations-json';
import { matchTranslationKeys } from 'src/translation-json/utils/match-translation-keys';

@Injectable()
export class TranslationJsonImportService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly projectSerivce: ProjectsService,
    private readonly translationFileService: TranslationFilesService,
  ) {}

  private async importNewFile(
    slug: string,
    namespace: string,
    translations: Record<string, unknown>,
    locale: LocaleCode,
    dryRun: boolean,
  ) {
    if (locale !== LocaleCode.EN) {
      throw new BadRequestException(
        'The locale must be en-US for new file imports.',
      );
    }

    if (dryRun) {
      throw new BadRequestException(
        'Dry run is not supported for new file import.',
      );
    }
    const existingProject = await this.projectSerivce.findOne(slug);
    const flattenTranslationsJsonResult = flattenTranslationJson(translations);
    const enUsLocale = await this.prismaService.locale.findUnique({
      where: { code: LocaleCode.EN },
    });

    if (!enUsLocale) {
      throw new InternalServerErrorException(
        'Supported locale is not configured in the database.',
      );
    }

    try {
      return await this.prismaService.$transaction(async (tx) => {
        const file = await tx.translationFile.create({
          data: {
            namespace,
            projectId: existingProject.id,
          },
        });
        const translationKeysData = flattenTranslationsJsonResult.map(
          (translation) => ({
            path: translation.path,
            pathKey: JSON.stringify(translation.path),
            translationFileId: file.id,
          }),
        );
        const createdKeys = await tx.translationKey.createManyAndReturn({
          data: translationKeysData,
        });

        const keyIdByPath = new Map(
          createdKeys.map((key) => [key.pathKey, key.id]),
        );

        const translationValuesData = flattenTranslationsJsonResult.map(
          (translation) => {
            const pathKey = JSON.stringify(translation.path);
            const translationKeyId = keyIdByPath.get(pathKey);

            if (translationKeyId === undefined) {
              throw new InternalServerErrorException(
                `Translation key not found: ${pathKey}`,
              );
            }

            return {
              translationKeyId,
              localeId: enUsLocale.id,
              text: translation.text,
            };
          },
        );

        await tx.translationValue.createMany({
          data: translationValuesData,
        });
        return {
          fileId: file.id,
          keysCreated: createdKeys.length,
        };
      });
    } catch (error) {
      if (
        error instanceof PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          'A translation file with this namespace already exists in the project.',
        );
      }
      throw error;
    }
  }

  private async importLanguage(
    slug: string,
    namespace: string,
    translations: Record<string, unknown>,
    locale: LocaleCode,
    dryRun: boolean,
  ) {
    if (locale === LocaleCode.EN) {
      throw new BadRequestException(
        "The locale can't be en-US for add language imports.",
      );
    }

    const existingFile = await this.translationFileService.findOne(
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

    const existingKeys = await this.prismaService.translationKey.findMany({
      where: {
        translationFileId: existingFile.id,
        deletedAt: null,
      },
      select: {
        id: true,
        pathKey: true,
      },
    });

    const importedTranslations = flattenTranslationJson(translations);

    const { matchedTranslations, unknownKeys } = matchTranslationKeys(
      importedTranslations,
      existingKeys,
    );

    const existingValues = await this.prismaService.translationValue.findMany({
      where: {
        localeId: existingLocale.id,
        translationKeyId: {
          in: matchedTranslations.map(
            (translation) => translation.translationKeyId,
          ),
        },
      },
      select: {
        translationKeyId: true,
      },
    });

    const existingValueIds = new Set(
      existingValues.map((value) => value.translationKeyId),
    );

    const translationsToCreate = matchedTranslations.filter(
      (translation) => !existingValueIds.has(translation.translationKeyId),
    );

    const importResult = {
      matched: matchedTranslations.length,
      created: 0,
      skippedExisting: matchedTranslations.length - translationsToCreate.length,
      unknownKeys: unknownKeys.slice(0, 50),
      unknownTotal: unknownKeys.length,
    };

    if (dryRun) {
      return {
        ...importResult,
        wouldCreate: translationsToCreate.length,
      };
    }

    if (translationsToCreate.length === 0) {
      return importResult;
    }

    const translationValuesData = translationsToCreate.map((translation) => ({
      translationKeyId: translation.translationKeyId,
      localeId: existingLocale.id,
      text: translation.text,
    }));

    const result = await this.prismaService.$transaction(async (tx) => {
      return tx.translationValue.createMany({
        data: translationValuesData,
        skipDuplicates: true,
      });
    });

    return {
      ...importResult,
      created: result.count,
    };
  }

  async importTranslationJson(
    slug: string,
    importTranslationJsonDto: ImportTranslationJsonDto,
  ) {
    const { namespace, translations, locale, dryRun, mode } =
      importTranslationJsonDto;

    if (mode === ImportMode.NEW_FILE) {
      return this.importNewFile(
        slug,
        namespace,
        translations,
        locale,
        !!dryRun,
      );
    } else if (mode === ImportMode.ADD_LANGUAGE) {
      return this.importLanguage(
        slug,
        namespace,
        translations,
        locale,
        !!dryRun,
      );
    }
  }
}
