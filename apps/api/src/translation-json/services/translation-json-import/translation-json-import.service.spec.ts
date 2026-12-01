import { Test, TestingModule } from '@nestjs/testing';
import { TranslationJsonImportService } from './translation-json-import.service';

describe('TranslationJsonImportService', () => {
  let service: TranslationJsonImportService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [TranslationJsonImportService],
    }).compile();

    service = module.get<TranslationJsonImportService>(
      TranslationJsonImportService,
    );
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
