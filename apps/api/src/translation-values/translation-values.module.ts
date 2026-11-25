import { Module } from '@nestjs/common';
import { TranslationValuesController } from './translation-values.controller';
import { TranslationValuesService } from './translation-values.service';
import { PrismaModule } from 'src/prisma/prisma.module';
import { TranslationKeysModule } from 'src/translation-keys/translation-key.module';

@Module({
  imports: [PrismaModule, TranslationKeysModule],
  controllers: [TranslationValuesController],
  providers: [TranslationValuesService],
})
export class TranslationValuesModule {}
