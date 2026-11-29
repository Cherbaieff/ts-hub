import { Module } from '@nestjs/common';
import { TranslationJsonController } from './translation-json.controller';
import { TranslationJsonExportService } from './services/translation-json-export/translation-json-export.service';
import { PrismaModule } from 'src/prisma/prisma.module';
import { TranslationFilesModule } from 'src/translation-files/translation-files.module';

@Module({
  imports: [PrismaModule, TranslationFilesModule],
  controllers: [TranslationJsonController],
  providers: [TranslationJsonExportService],
})
export class TranslationJsonModule {}
