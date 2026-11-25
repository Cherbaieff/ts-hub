import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateTranslationValueDto } from './dto/create-translation-value.dto';
import { TranslationKeysService } from 'src/translation-keys/translation-keys.service';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/client';
import { TranslationValueResponseDto } from './dto/translation-value-response.dto';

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
}
