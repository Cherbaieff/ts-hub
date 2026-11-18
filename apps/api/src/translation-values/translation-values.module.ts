import { Module } from '@nestjs/common';
import { TranslationValuesController } from './translation-values.controller';
import { TranslationValuesService } from './translation-values.service';

@Module({
  controllers: [TranslationValuesController],
  providers: [TranslationValuesService]
})
export class TranslationValuesModule {}
