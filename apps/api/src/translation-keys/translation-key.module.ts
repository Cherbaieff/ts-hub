import { Module } from '@nestjs/common';
import { TranslationKeysService } from './translation-keys.service';
import { TranslationKeysController } from './translation-keys.controller';
import { PrismaModule } from 'src/prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  providers: [TranslationKeysService],
  controllers: [TranslationKeysController],
})
export class TranslationKeysModule {}
