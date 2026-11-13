import { ConflictException, Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { ProjectsService } from 'src/projects/projects.service';
import { CreateTranslationFileDto } from './dto/create-translation-file.dto';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/client';

@Injectable()
export class TranslationFilesService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly projectsService: ProjectsService,
  ) {}

  async create(
    slug: string,
    createTranslationFileDto: CreateTranslationFileDto,
  ) {
    const project = await this.projectsService.findOne(slug);

    try {
      return await this.prismaService.translationFile.create({
        data: {
          namespace: createTranslationFileDto.namespace,
          projectId: project.id,
        },
        omit: {
          projectId: true,
        },
      });
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new ConflictException(
            'Translation file with this name already exists in the project',
          );
        }
      }
      throw error;
    }
  }

  async findAll(slug: string) {
    const existingProject = await this.projectsService.findOne(slug);

    return this.prismaService.translationFile.findMany({
      where: {
        projectId: existingProject.id,
      },
      orderBy: { namespace: 'asc' },
      omit: { projectId: true },
    });
  }
}
