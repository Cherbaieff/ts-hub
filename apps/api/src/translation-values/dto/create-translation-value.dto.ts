import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsNotEmpty, IsString, Matches } from 'class-validator';

export class CreateTranslationValueDto {
  @ApiProperty({
    description: 'Translation text.',
    example: 'Guardar',
  })
  @Matches(/\S/, {
    message: 'Translation text cannot contain only whitespace.',
  })
  @IsNotEmpty()
  @IsString()
  text: string;

  @ApiProperty({
    description: 'Translation locale code.',
    example: 'es-US',
  })
  @IsString()
  @IsIn(['en-US', 'es-US', 'ar-SA'])
  locale: string;
}
