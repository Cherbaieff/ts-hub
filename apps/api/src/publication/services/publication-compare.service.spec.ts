import { Test, TestingModule } from '@nestjs/testing';
import { PublicationCompareService } from './publication-compare.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { TranslationFilesService } from 'src/translation-files/translation-files.service';

describe('PublicationCompareService', () => {
  let service: PublicationCompareService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PublicationCompareService,
        { provide: PrismaService, useValue: {} },
        { provide: TranslationFilesService, useValue: {} },
      ],
    }).compile();

    service = module.get<PublicationCompareService>(PublicationCompareService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
