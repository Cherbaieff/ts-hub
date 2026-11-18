import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateTranslationKeyDto } from './dto/create-translation-key.dto';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/client';

@Injectable()
export class TranslationKeysService {
  constructor(private readonly prismaService: PrismaService) {}

  private async findExistingTranslationKey(id: number) {
    const existingTranslationKey =
      await this.prismaService.translationKey.findUnique({
        where: { id },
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

    return existingTranslationKey;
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

    try {
      return await this.prismaService.translationKey.create({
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
    } catch (error) {
      if (
        error instanceof PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('Translation key already exists');
      }

      throw error;
    }
  }

  async findOne(id: number) {
    return this.findExistingTranslationKey(id);
  }
}
