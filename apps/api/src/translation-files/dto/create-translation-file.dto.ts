import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, Matches, MinLength } from 'class-validator';

export class CreateTranslationFileDto {
  @ApiProperty({
    description: 'Name of the translation file within the project.',
    example: 'translation.json',
    minLength: 2,
  })
  @IsNotEmpty()
  @MinLength(2)
  @Matches(/\S/, {
    message: 'File name cannot contain only whitespace.',
  })
  @IsString()
  namespace: string;
}
