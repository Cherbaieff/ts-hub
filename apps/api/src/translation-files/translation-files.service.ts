import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { ProjectsService } from 'src/projects/projects.service';
import { CreateTranslationFileDto } from './dto/create-translation-file.dto';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/client';
import { UpdateTranslationFileDto } from './dto/update-translation-file.dto';
import { PublicationStatus } from 'src/common/types/publication-status';
import {
  compareTranslationState,
  derivePublicationStatus,
  emptyLocaleEntriesMap,
} from 'src/publication/utils/compare-translations';
import {
  fetchDraftEntriesByFile,
  fetchDraftEntriesByLocale,
  fetchPublishedEntriesByFile,
  fetchPublishedEntriesByLocale,
} from 'src/publication/utils/fetch-translation-state';

@Injectable()
export class TranslationFilesService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly projectsService: ProjectsService,
  ) {}

  private async findExistingTranslationFile(slug: string, namespace: string) {
    const existingProject = await this.projectsService.findOne(slug);

    const existingTranslationFile =
      await this.prismaService.translationFile.findUnique({
        where: {
          projectId_namespace: { projectId: existingProject.id, namespace },
        },
      });

    if (!existingTranslationFile) {
      throw new NotFoundException(
        `The translation file "${namespace}" not found in the project`,
      );
    }

    return existingTranslationFile;
  }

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

  async findOne(slug: string, namespace: string) {
    return this.findExistingTranslationFile(slug, namespace);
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

  private async computePublicationStatus(
    translationFileId: number,
    publishedAt: Date | null,
  ): Promise<PublicationStatus> {
    if (!publishedAt) {
      return PublicationStatus.DRAFT;
    }

    const [draftByLocale, publishedByLocale] = await Promise.all([
      fetchDraftEntriesByLocale(this.prismaService, translationFileId),
      fetchPublishedEntriesByLocale(this.prismaService, translationFileId),
    ]);

    return derivePublicationStatus(
      true,
      compareTranslationState(draftByLocale, publishedByLocale),
    );
  }

  async findOneWithStatus(slug: string, namespace: string) {
    const translationFile = await this.findOne(slug, namespace);

    const publicationStatus = await this.computePublicationStatus(
      translationFile.id,
      translationFile.publishedAt,
    );

    return { ...translationFile, publicationStatus };
  }

  async findAllWithStatus(slug: string) {
    const translationFiles = await this.findAll(slug);

    if (translationFiles.length === 0) {
      return translationFiles;
    }

    const fileIds = translationFiles.map((file) => file.id);

    const [draftByFile, publishedByFile] = await Promise.all([
      fetchDraftEntriesByFile(this.prismaService, fileIds),
      fetchPublishedEntriesByFile(this.prismaService, fileIds),
    ]);

    return translationFiles.map((file) => {
      if (!file.publishedAt) {
        return { ...file, publicationStatus: PublicationStatus.DRAFT };
      }

      const changes = compareTranslationState(
        draftByFile.get(file.id) ?? emptyLocaleEntriesMap(),
        publishedByFile.get(file.id) ?? emptyLocaleEntriesMap(),
      );

      return {
        ...file,
        publicationStatus: derivePublicationStatus(true, changes),
      };
    });
  }

  async update(
    slug: string,
    namespace: string,
    updateTranslationFileDto: UpdateTranslationFileDto,
  ) {
    const existingTranslationFile = await this.findExistingTranslationFile(
      slug,
      namespace,
    );

    try {
      return await this.prismaService.translationFile.update({
        where: {
          projectId_namespace: {
            projectId: existingTranslationFile.projectId,
            namespace: existingTranslationFile.namespace,
          },
        },
        data: updateTranslationFileDto,
      });
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new ConflictException(
            'Translation file with this namespace already exists in the project',
          );
        }
      }
      throw error;
    }
  }

  async delete(slug: string, namespace: string) {
    const existingTranslatioFile = await this.findExistingTranslationFile(
      slug,
      namespace,
    );

    await this.prismaService.translationFile.delete({
      where: {
        projectId_namespace: {
          projectId: existingTranslatioFile.projectId,
          namespace: existingTranslatioFile.namespace,
        },
      },
    });
  }
}
