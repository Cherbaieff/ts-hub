import { ApiProperty } from '@nestjs/swagger';

export class ProjectResponseDto {
  @ApiProperty({ example: 1, description: 'Project ID' })
  id: number;

  @ApiProperty({
    example: 'SmartTeach',
    description: 'Readable name of the project.',
  })
  name: string;

  @ApiProperty({
    example: 'smart-teach',
    description: 'Unique URL-friendly identifier of the project.',
  })
  slug: string;

  @ApiProperty({
    example: 'Translation management for DCR UI',
    description: 'Optional description of the projects purpose.',
    nullable: true,
    type: String,
  })
  description: string | null;

  @ApiProperty({
    type: String,
    format: 'date-time',
    example: '2026-11-07T09:30:00.000Z',
    description: 'Timestamp when the project was created.',
  })
  createdAt: Date;

  @ApiProperty({
    type: String,
    format: 'date-time',
    example: '2026-11-07T09:40:00.000Z',
    description: 'Timestamp when the project was last updated.',
  })
  updatedAt: Date;
}
