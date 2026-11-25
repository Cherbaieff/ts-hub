import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateTranslationValueDto } from './dto/create-translation-value.dto';
import { TranslationKeysService } from 'src/translation-keys/translation-keys.service';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/client';
import { TranslationValueResponseDto } from './dto/translation-value-response.dto';
import { UpdateTranslationValueDto } from './dto/update-translation-value.dto';
import { LocaleCode } from 'src/common/types/locale';

@Injectable()
export class TranslationValuesService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly translationKeyService: TranslationKeysService,
  ) {}

  async create(
    translationKeyId: number,
    createTranslationValueDto: CreateTranslationValueDto,
  ): Promise<TranslationValueResponseDto> {
    const existingTranslationKey =
      await this.translationKeyService.findOne(translationKeyId);

    const existingLocale = await this.prismaService.locale.findUnique({
      where: { code: createTranslationValueDto.locale },
    });

    if (!existingLocale) {
      throw new InternalServerErrorException(
        'Supported locale is not configured in the database.',
      );
    }

    try {
      const createdTranslationValue =
        await this.prismaService.translationValue.create({
          data: {
            text: createTranslationValueDto.text,
            localeId: existingLocale.id,
            translationKeyId: existingTranslationKey.id,
          },
          select: {
            id: true,
            text: true,
            locale: {
              select: {
                code: true,
              },
            },
          },
        });

      return {
        id: createdTranslationValue.id,
        text: createdTranslationValue.text,
        locale: createdTranslationValue.locale.code,
      };
    } catch (error) {
      if (
        error instanceof PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          'A translation for this locale already exists.',
        );
      }
      throw error;
    }
  }

  async update(
    translationKeyId: number,
    locale: string,
    updateTranslationValueDto: UpdateTranslationValueDto,
  ) {
    const existingTranslationKey =
      await this.translationKeyService.findOne(translationKeyId);

    const existingLocale = await this.prismaService.locale.findUnique({
      where: { code: locale },
    });

    if (!existingLocale) {
      throw new InternalServerErrorException(
        'Supported locale is not configured in the database.',
      );
    }

    try {
      const updatedTranslationValue =
        await this.prismaService.translationValue.update({
          where: {
            translationKeyId_localeId: {
              translationKeyId: existingTranslationKey.id,
              localeId: existingLocale.id,
            },
          },
          data: {
            text: updateTranslationValueDto.text,
          },
          select: {
            id: true,
            text: true,
            locale: {
              select: {
                code: true,
              },
            },
          },
        });

      return {
        id: updatedTranslationValue.id,
        text: updatedTranslationValue.text,
        locale: updatedTranslationValue.locale.code,
      };
    } catch (error) {
      if (
        error instanceof PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new NotFoundException(
          'Translation value for the specified locale was not found.',
        );
      }
      throw error;
    }
  }

  async delete(translationKeyId: number, locale: LocaleCode) {
    const existingTranslationKey =
      await this.translationKeyService.findOne(translationKeyId);

    if (locale === LocaleCode.EN) {
      throw new BadRequestException(
        'The default English translation cannot be deleted.',
      );
    }

    const existingLocale = await this.prismaService.locale.findUnique({
      where: { code: locale },
    });

    if (!existingLocale) {
      throw new InternalServerErrorException(
        'Supported locale is not configured in the database.',
      );
    }

    try {
      await this.prismaService.translationValue.delete({
        where: {
          translationKeyId_localeId: {
            translationKeyId: existingTranslationKey.id,
            localeId: existingLocale.id,
          },
        },
      });
    } catch (error) {
      if (
        error instanceof PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new NotFoundException('Translation value does not exist');
      }

      throw error;
    }
  }
}
