import { Test, TestingModule } from '@nestjs/testing';
import { TranslationJsonExportService } from './translation-json-export.service';

describe('TranslationJsonExportService', () => {
  let service: TranslationJsonExportService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [TranslationJsonExportService],
    }).compile();

    service = module.get<TranslationJsonExportService>(TranslationJsonExportService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
