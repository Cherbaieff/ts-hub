import { PartialType } from '@nestjs/swagger';
import { CreateTranslationFileDto } from './create-translation-file.dto';

export class UpdateTranslationFileDto extends PartialType(
  CreateTranslationFileDto,
) {}
