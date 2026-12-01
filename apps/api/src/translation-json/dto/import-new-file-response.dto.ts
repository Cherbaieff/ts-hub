import { ApiProperty } from '@nestjs/swagger';

export class ImportNewFileResponseDto {
  @ApiProperty({
    description: 'ID of the created translation file.',
    example: 15,
  })
  fileId: number;

  @ApiProperty({
    description: 'Number of imported translation keys.',
    example: 50,
  })
  keysCreated: number;
}
