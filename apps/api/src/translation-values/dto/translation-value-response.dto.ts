import { ApiProperty } from '@nestjs/swagger';

export class TranslationValueResponseDto {
  @ApiProperty({ example: 101 })
  id: number;

  @ApiProperty({ example: 'Save' })
  text: string;

  @ApiProperty({
    example: 'en-US',
    enum: ['en-US', 'es-US', 'ar-SA'],
  })
  locale: string;
}
