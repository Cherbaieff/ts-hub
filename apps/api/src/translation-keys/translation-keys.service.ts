import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateTranslationKeyDto } from './dto/create-translation-key.dto';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/client';
import { FindTranslationKeysQueryDto } from './dto/find-translation-keys-query.dto';
import { UpdateTranslationKeyDto } from './dto/update-translation-key.dto';
import { normalizePathKey } from './keys/normalize-key';

@Injectable()
export class TranslationKeysService {
  constructor(private readonly prismaService: PrismaService) {}

  private async findExistingTranslationKey(id: number) {
    const existingTranslationKey =
      await this.prismaService.translationKey.findUnique({
        where: { id, deletedAt: null },
        select: {
          id: true,
          translationFileId: true,
          path: true,
          translationValues: {
            select: {
              id: true,
              text: true,
              locale: {
                select: {
                  code: true,
                },
              },
            },
          },
        },
      });

    if (!existingTranslationKey) {
      throw new NotFoundException(
        `Translation key with the ID: ${id} is not found`,
      );
    }

    return {
      ...existingTranslationKey,
      translationValues: existingTranslationKey.translationValues.map(
        (translationValue) => ({
          id: translationValue.id,
          text: translationValue.text,
          locale: translationValue.locale.code,
        }),
      ),
    };
  }

  async create(
    translationFileId: number,
    createTranslationKeyDto: CreateTranslationKeyDto,
  ) {
    const existingTranslationFile =
      await this.prismaService.translationFile.findUnique({
        where: { id: translationFileId },
      });

    if (!existingTranslationFile) {
      throw new NotFoundException(
        `Translation file with ID: ${translationFileId} not found`,
      );
    }

    const enUsLocale = await this.prismaService.locale.findUnique({
      where: { code: 'en-US' },
    });

    if (!enUsLocale) {
      throw new InternalServerErrorException(
        'Required locale en-US is not configured',
      );
    }

    const pathKey = JSON.stringify(createTranslationKeyDto.path);

    if (!createTranslationKeyDto.confirmSimilar) {
      const normalizedTarget = normalizePathKey(createTranslationKeyDto.path);

      const existingKeysInFile =
        await this.prismaService.translationKey.findMany({
          where: { translationFileId, deletedAt: null },
          select: { id: true, path: true, pathKey: true },
        });

      const similarKeys = existingKeysInFile.filter(
        (existingKey) =>
          existingKey.pathKey !== pathKey &&
          normalizePathKey(existingKey.path) === normalizedTarget,
      );

      if (similarKeys.length > 0) {
        throw new ConflictException({
          code: 'SIMILAR_KEY_EXISTS',
          message:
            'A similar translation key already exists in this file. Pass confirmSimilar: true to create it anyway.',
          similar: similarKeys.map((key) => ({ id: key.id, path: key.path })),
        });
      }
    }

    try {
      const createdTranslationKey =
        await this.prismaService.translationKey.create({
          data: {
            translationFileId,
            path: createTranslationKeyDto.path,
            pathKey,
            translationValues: {
              create: {
                localeId: enUsLocale.id,
                text: createTranslationKeyDto.text,
              },
            },
          },
          select: {
            id: true,
            translationFileId: true,
            path: true,
            translationValues: {
              select: {
                id: true,
                text: true,
                locale: {
                  select: {
                    code: true,
                  },
                },
              },
            },
          },
        });

      return {
        ...createdTranslationKey,
        translationValues: createdTranslationKey.translationValues.map(
          (translationValue) => ({
            id: translationValue.id,
            text: translationValue.text,
            locale: translationValue.locale.code,
          }),
        ),
      };
    } catch (error) {
      if (
        error instanceof PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          'A translation key with the same path already exists in this file.',
        );
      }

      throw error;
    }
  }

  async findOne(id: number) {
    return this.findExistingTranslationKey(id);
  }

  private async filterTranslationKeys(
    translationFileId: number,
    query: FindTranslationKeysQueryDto,
  ) {
    const { search = '', page = 1, limit = 20 } = query;

    const where = {
      translationFileId,
      deletedAt: null,
      ...(search && {
        pathKey: { contains: search, mode: 'insensitive' as const },
      }),
    };

    const [filteredData, totalCount] = await Promise.all([
      this.prismaService.translationKey.findMany({
        where,
        orderBy: { id: 'asc' as const },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          translationFileId: true,
          path: true,
          translationValues: {
            select: {
              id: true,
              text: true,
              locale: {
                select: {
                  code: true,
                },
              },
            },
          },
        },
      }),
      this.prismaService.translationKey.count({
        where,
      }),
    ]);

    return {
      data: filteredData.map((key) => ({
        ...key,
        translationValues: key.translationValues.map((translationValue) => ({
          id: translationValue.id,
          text: translationValue.text,
          locale: translationValue.locale.code,
        })),
      })),
      meta: {
        page,
        limit,
        total: totalCount,
        totalPages: Math.ceil(totalCount / limit),
      },
    };
  }

  async findAll(translationFileId: number, query: FindTranslationKeysQueryDto) {
    const existingTranslationFile =
      await this.prismaService.translationFile.findUnique({
        where: { id: translationFileId },
      });

    if (!existingTranslationFile) {
      throw new NotFoundException(
        `Translation file with ID: ${translationFileId} not found`,
      );
    }

    return this.filterTranslationKeys(translationFileId, query);
  }

  async update(id: number, updateTranslationKeyDto: UpdateTranslationKeyDto) {
    const existingTranslationKey = await this.findExistingTranslationKey(id);

    const pathKey = JSON.stringify(updateTranslationKeyDto.path);

    try {
      const updatedTranslationKey =
        await this.prismaService.translationKey.update({
          where: { id: existingTranslationKey.id },
          data: {
            path: updateTranslationKeyDto.path,
            pathKey,
          },
          select: {
            id: true,
            translationFileId: true,
            path: true,
            translationValues: {
              select: {
                id: true,
                text: true,
                locale: {
                  select: {
                    code: true,
                  },
                },
              },
            },
          },
        });

      return {
        ...updatedTranslationKey,
        translationValues: updatedTranslationKey.translationValues.map(
          (translationValue) => ({
            id: translationValue.id,
            text: translationValue.text,
            locale: translationValue.locale.code,
          }),
        ),
      };
    } catch (error) {
      if (
        error instanceof PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          'A translation key with the same path already exists in this file.',
        );
      }

      throw error;
    }
  }

  async delete(id: number) {
    const existingTranslationKey = await this.findExistingTranslationKey(id);

    await this.prismaService.translationKey.update({
      where: { id: existingTranslationKey.id, deletedAt: null },
      data: {
        deletedAt: new Date(),
      },
    });
  }
}
