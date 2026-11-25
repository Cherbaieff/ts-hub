import { PickType } from '@nestjs/swagger';
import { CreateTranslationKeyDto } from './create-translation-key.dto';

export class UpdateTranslationKeyDto extends PickType(CreateTranslationKeyDto, [
  'path',
] as const) {}
