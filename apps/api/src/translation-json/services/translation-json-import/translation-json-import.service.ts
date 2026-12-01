import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
  NotImplementedException,
} from '@nestjs/common';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/client';
import { LocaleCode } from 'src/common/types/locale';
import { PrismaService } from 'src/prisma/prisma.service';
import { ProjectsService } from 'src/projects/projects.service';
import {
  ImportMode,
  ImportTranslationJsonDto,
} from 'src/translation-json/dto/import-translation-json.dto';
import { flattenTranslationJson } from 'src/translation-json/utils/flatten-translations-json';

@Injectable()
export class TranslationJsonImportService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly projectSerivce: ProjectsService,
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

  private async importLanguage() {}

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
      throw new NotImplementedException(
        'Add language import is not implemented yet.',
      );
    }
  }
}
