import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/client';
import { UpdateProjectDto } from './dto/update-project.dto';

@Injectable()
export class ProjectsService {
  constructor(private readonly prismaService: PrismaService) {}

  private async findProjectBySlug(slug: string) {
    const existingProject = await this.prismaService.project.findUnique({
      where: { slug },
    });

    if (!existingProject) {
      throw new NotFoundException(
        `Project with the slug: ${slug} is not found`,
      );
    }

    return existingProject;
  }

  async create(createProjectDto: CreateProjectDto) {
    try {
      return await this.prismaService.project.create({
        data: createProjectDto,
      });
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new ConflictException('Project slug already exists');
        }
      }
      throw error;
    }
  }

  async findAll() {
    return this.prismaService.project.findMany({
      orderBy: { name: 'asc' },
    });
  }

  async findOne(slug: string) {
    return this.findProjectBySlug(slug);
  }

  async update(slug: string, updateProjectDto: UpdateProjectDto) {
    await this.findProjectBySlug(slug);

    try {
      return await this.prismaService.project.update({
        where: { slug },
        data: updateProjectDto,
      });
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new ConflictException('Project slug already exists');
        }
      }
      throw error;
    }
  }

  async delete(slug: string) {
    await this.findProjectBySlug(slug);
    await this.prismaService.project.delete({ where: { slug } });
  }
}
