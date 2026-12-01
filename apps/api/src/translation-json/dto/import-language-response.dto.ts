import { ApiProperty } from '@nestjs/swagger';

export class ImportLanguageResponseDto {
  @ApiProperty({ example: 45 })
  matched: number;

  @ApiProperty({ example: 43 })
  created: number;

  @ApiProperty({ example: 2 })
  skippedExisting: number;

  @ApiProperty({
    type: 'array',
    items: {
      type: 'array',
      items: { type: 'string' },
    },
    example: [['unknownKey']],
  })
  unknownKeys: string[][];

  @ApiProperty({ example: 1 })
  unknownTotal: number;

  @ApiProperty({
    description: 'Number of values that would be created during dry run.',
    example: 43,
    required: false,
  })
  wouldCreate?: number;
}
