import { Module } from '@nestjs/common';
import { TranslationFilesController } from './translation-files.controller';
import { TranslationFilesService } from './translation-files.service';
import { PrismaModule } from 'src/prisma/prisma.module';
import { ProjectsModule } from 'src/projects/projects.module';

@Module({
  imports: [PrismaModule, ProjectsModule],
  controllers: [TranslationFilesController],
  providers: [TranslationFilesService],
  exports: [TranslationFilesService],
})
export class TranslationFilesModule {}
