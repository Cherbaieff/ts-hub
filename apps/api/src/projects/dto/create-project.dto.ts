import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, Matches, MinLength } from 'class-validator';

export class CreateProjectDto {
  @ApiProperty({
    example: 'DCR UI',
    description: 'Readable name of the project.',
    minLength: 2,
  })
  @MinLength(2)
  @Matches(/\S/, {
    message: 'Project name cannot contain only whitespace.',
  })
  @IsString()
  name: string;

  @ApiProperty({
    example: 'smart-teach',
    description:
      'Unique URL-friendly project identifier. Use lowercase letters, numbers and hyphens.',
    minLength: 2,
  })
  @IsString()
  @MinLength(2)
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message:
      'Slug must contain only lowercase letters, numbers and single hyphens between words.',
  })
  slug: string;

  @ApiProperty({
    example: 'Short description of the project',
    description: 'Description of the project.',
    required: false,
  })
  @IsOptional()
  @IsString()
  description?: string;
}
