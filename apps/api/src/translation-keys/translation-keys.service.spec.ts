import { Test, TestingModule } from '@nestjs/testing';
import { TranslationKeysService } from './translation-keys.service';

describe('TranslationKeysService', () => {
  let service: TranslationKeysService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [TranslationKeysService],
    }).compile();

    service = module.get<TranslationKeysService>(TranslationKeysService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
