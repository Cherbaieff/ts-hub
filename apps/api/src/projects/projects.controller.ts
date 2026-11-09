import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { CreateProjectDto } from './dto/create-project.dto';
import { ProjectsService } from './projects.service';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { ProjectResponseDto } from './dto/project-response.dto';
import { UpdateProjectDto } from './dto/update-project.dto';

@ApiTags('Projects')
@Controller('projects')
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @ApiOperation({
    summary: 'Create a new project',
    description: 'Create a new project with the given data',
  })
  @ApiCreatedResponse({
    type: ProjectResponseDto,
    description: 'Project created successfully',
  })
  @ApiBadRequestResponse({ description: 'Invalid request body' })
  @ApiConflictResponse({ description: 'Project slug already exists' })
  @Post()
  async create(@Body() createProjectDto: CreateProjectDto) {
    return this.projectsService.create(createProjectDto);
  }

  @ApiOperation({
    summary: 'Get all projects',
    description: 'Get all projects',
  })
  @ApiOkResponse({
    type: [ProjectResponseDto],
    description: 'Projects retrieved successfully',
  })
  @Get()
  async findAll() {
    return this.projectsService.findAll();
  }

  @ApiOperation({
    summary: 'Get project by slug',
    description: 'Retrieve a single project using its unique slug.',
  })
  @ApiOkResponse({
    type: ProjectResponseDto,
    description: 'Project retrieved successfully',
  })
  @ApiNotFoundResponse({
    description: 'Project not found',
  })
  @ApiParam({
    name: 'slug',
    description: 'Unique project slug',
    example: 'dcr-ui',
    type: String,
  })
  @Get(':slug')
  async findOne(@Param('slug') slug: string) {
    return this.projectsService.findOne(slug);
  }

  @ApiOperation({
    summary: 'Update project by slug',
    description: 'Update project by its unique slug',
  })
  @ApiOkResponse({
    type: ProjectResponseDto,
    description: 'Project updated successfully',
  })
  @ApiNotFoundResponse({
    description: 'Project not found',
  })
  @ApiBadRequestResponse({
    description: 'Invalid request body',
  })
  @ApiParam({
    name: 'slug',
    description: 'Unique project slug',
    example: 'dcr-ui',
    type: String,
  })
  @Patch(':slug')
  async update(
    @Param('slug') slug: string,
    @Body() updateProjectDto: UpdateProjectDto,
  ) {
    return this.projectsService.update(slug, updateProjectDto);
  }

  @ApiOperation({
    summary: 'Delete project by slug',
    description: 'Delete project by its unique slug',
  })
  @ApiNoContentResponse({
    description: 'Project deleted successfully',
  })
  @ApiNotFoundResponse({
    description: 'Project not found',
  })
  @ApiParam({
    name: 'slug',
    description: 'Unique project slug',
    example: 'dcr-ui',
    type: String,
  })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':slug')
  async delete(@Param('slug') slug: string) {
    return this.projectsService.delete(slug);
  }
}
