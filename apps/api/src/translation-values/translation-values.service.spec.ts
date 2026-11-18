import { Test, TestingModule } from '@nestjs/testing';
import { TranslationValuesService } from './translation-values.service';

describe('TranslationValuesService', () => {
  let service: TranslationValuesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [TranslationValuesService],
    }).compile();

    service = module.get<TranslationValuesService>(TranslationValuesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
