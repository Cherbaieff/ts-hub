import { ApiProperty } from '@nestjs/swagger';

export class SimilarKeyDto {
  @ApiProperty({ description: 'ID of the existing similar key.', example: 42 })
  id: number;

  @ApiProperty({
    description: 'Path segments of the existing similar key.',
    example: ['buttons', 'Save'],
    type: [String],
  })
  path: string[];
}

export class SimilarKeyExistsResponseDto {
  @ApiProperty({
    description: 'Machine-readable error code.',
    example: 'SIMILAR_KEY_EXISTS',
  })
  code: 'SIMILAR_KEY_EXISTS';

  @ApiProperty({
    description: 'Human-readable error message.',
    example:
      'A similar translation key already exists in this file. Pass confirmSimilar: true to create it anyway.',
  })
  message: string;

  @ApiProperty({
    description:
      'Existing keys in the same file that look like near-duplicates.',
    type: [SimilarKeyDto],
  })
  similar: SimilarKeyDto[];
}
