import { Module } from '@nestjs/common';
import { TranslationKeysService } from './translation-keys.service';
import { TranslationFileKeysController } from './translation-file-keys.controller';
import { PrismaModule } from 'src/prisma/prisma.module';
import { TranslationKeysController } from './translation-keys.controller';

@Module({
  imports: [PrismaModule],
  providers: [TranslationKeysService],
  controllers: [TranslationFileKeysController, TranslationKeysController],
  exports: [TranslationKeysService],
})
export class TranslationKeysModule {}
