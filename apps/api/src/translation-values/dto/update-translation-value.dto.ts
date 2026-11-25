import { PickType } from '@nestjs/swagger';
import { CreateTranslationValueDto } from './create-translation-value.dto';

export class UpdateTranslationValueDto extends PickType(
  CreateTranslationValueDto,
  ['text'] as const,
) {}
