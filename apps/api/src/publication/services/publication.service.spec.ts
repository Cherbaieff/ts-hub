import { Test, TestingModule } from '@nestjs/testing';
import { PublicationService } from './publication.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { TranslationFilesService } from 'src/translation-files/translation-files.service';

describe('PublicationService', () => {
  let service: PublicationService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PublicationService,
        { provide: PrismaService, useValue: {} },
        { provide: TranslationFilesService, useValue: {} },
      ],
    }).compile();

    service = module.get<PublicationService>(PublicationService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
