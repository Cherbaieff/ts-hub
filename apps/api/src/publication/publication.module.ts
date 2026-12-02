import { Module } from '@nestjs/common';
import { PublicationCompareService } from './services/publication-compare.service';
import { PublicationController } from './publication.controller';
import { PublicationService } from './services/publication.service';
import { PrismaModule } from 'src/prisma/prisma.module';
import { TranslationFilesModule } from 'src/translation-files/translation-files.module';

@Module({
  imports: [PrismaModule, TranslationFilesModule],
  providers: [PublicationService, PublicationCompareService],
  controllers: [PublicationController],
})
export class PublicationModule {}
