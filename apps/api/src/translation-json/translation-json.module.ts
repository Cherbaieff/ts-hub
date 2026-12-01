import { Module } from '@nestjs/common';
import { TranslationJsonController } from './translation-json.controller';
import { TranslationJsonExportService } from './services/translation-json-export/translation-json-export.service';
import { PrismaModule } from 'src/prisma/prisma.module';
import { TranslationFilesModule } from 'src/translation-files/translation-files.module';
import { TranslationJsonImportService } from './services/translation-json-import/translation-json-import.service';
import { ProjectsModule } from 'src/projects/projects.module';

@Module({
  imports: [PrismaModule, TranslationFilesModule, ProjectsModule],
  controllers: [TranslationJsonController],
  providers: [TranslationJsonExportService, TranslationJsonImportService],
})
export class TranslationJsonModule {}
