import { Test } from '@nestjs/testing';
import { TranslationFilesService } from './translation-files.service';
import { ProjectsService } from 'src/projects/projects.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/client';
import { PublicationStatus } from 'src/common/types/publication-status';

describe('TranslationFilesService', () => {
  let service: TranslationFilesService;

  const prismaMock = {
    translationFile: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      delete: jest.fn(),
      update: jest.fn(),
    },
    translationKey: {
      findMany: jest.fn(),
    },
    publishedTranslation: {
      findMany: jest.fn(),
    },
  };

  const projectServiceMock = {
    findOne: jest.fn(),
  };

  beforeEach(async () => {
    jest.resetAllMocks();

    const moduleRef = await Test.createTestingModule({
      providers: [
        TranslationFilesService,
        {
          provide: PrismaService,
          useValue: prismaMock,
        },
        {
          provide: ProjectsService,
          useValue: projectServiceMock,
        },
      ],
    }).compile();

    service = moduleRef.get(TranslationFilesService);
  });

  describe('create', () => {
    it('should create a translation file when the project exists', async () => {
      const projectMock = {
        id: 2,
        name: 'Test Two',
        slug: 'test-two',
        description: null,
        createdAt: '2026-11-07T10:42:40.397Z',
        updatedAt: '2026-11-07T14:06:25.400Z',
      };

      const translationFileMock = {
        id: 2,
        namespace: 'test.json',
        createdAt: '2026-11-08T20:43:37.419Z',
        updatedAt: '2026-11-08T20:43:37.419Z',
      };

      projectServiceMock.findOne.mockResolvedValue(projectMock);
      prismaMock.translationFile.create.mockResolvedValue(translationFileMock);

      const result = await service.create(projectMock.slug, {
        namespace: 'test.json',
      });

      expect(result).toEqual(translationFileMock);

      expect(prismaMock.translationFile.create).toHaveBeenCalledTimes(1);
      expect(prismaMock.translationFile.create).toHaveBeenCalledWith({
        data: {
          namespace: 'test.json',
          projectId: projectMock.id,
        },
        omit: {
          projectId: true,
        },
      });
    });

    it('should propagate NotFoundException when the project does not exist', async () => {
      projectServiceMock.findOne.mockRejectedValue(
        new NotFoundException('Project not found'),
      );

      await expect(
        service.create('test', { namespace: 'test' }),
      ).rejects.toThrow(NotFoundException);

      expect(prismaMock.translationFile.create).not.toHaveBeenCalled();
    });

    it('should propagate unexpected database errors', async () => {
      const databaseError = new Error('Database connection failed');

      const projectMock = {
        id: 2,
        name: 'Test Two',
        slug: 'test-two',
        description: null,
        createdAt: '2026-11-07T10:42:40.397Z',
        updatedAt: '2026-11-07T14:06:25.400Z',
      };

      projectServiceMock.findOne.mockResolvedValue(projectMock);
      prismaMock.translationFile.create.mockRejectedValue(databaseError);

      await expect(
        service.create(projectMock.slug, { namespace: 'test.json' }),
      ).rejects.toThrow(databaseError);

      expect(prismaMock.translationFile.create).toHaveBeenCalledTimes(1);
    });

    it('should throw ConflictException when the namespace already exists in the project', async () => {
      const prismaError = new PrismaClientKnownRequestError(
        'Unique constraint failed',
        {
          code: 'P2002',
          clientVersion: '7.0.0',
        },
      );

      const projectMock = {
        id: 2,
        name: 'Test Two',
        slug: 'test-two',
        description: null,
        createdAt: '2026-11-07T10:42:40.397Z',
        updatedAt: '2026-11-07T14:06:25.400Z',
      };

      projectServiceMock.findOne.mockResolvedValue(projectMock);
      prismaMock.translationFile.create.mockRejectedValue(prismaError);

      await expect(
        service.create('test-two', { namespace: 'test.json' }),
      ).rejects.toThrow(ConflictException);

      expect(prismaMock.translationFile.create).toHaveBeenCalledTimes(1);
      expect(prismaMock.translationFile.create).toHaveBeenCalledWith({
        data: {
          namespace: 'test.json',
          projectId: projectMock.id,
        },
        omit: {
          projectId: true,
        },
      });
    });
  });

  describe('findAll', () => {
    it('should return all translation files', async () => {
      const existingProject = {
        id: 2,
        name: 'Test Two',
        slug: 'test-two',
        description: null,
        createdAt: '2026-11-07T10:42:40.397Z',
        updatedAt: '2026-11-07T14:06:25.400Z',
      };
      const translationFiles = [
        {
          id: 1,
          projectId: 2,
          namespace: 'test1',
          createdAt: '2026-11-07T10:42:40.397Z',
          updatedAt: '2026-11-07T14:06:25.400Z',
        },
        {
          id: 2,
          projectId: 2,
          namespace: 'test2',
          createdAt: '2026-11-07T10:42:40.397Z',
          updatedAt: '2026-11-07T14:06:25.400Z',
        },
      ];
      projectServiceMock.findOne.mockResolvedValue(existingProject);
      prismaMock.translationFile.findMany.mockResolvedValue(translationFiles);

      const result = await service.findAll(existingProject.slug);

      expect(result).toEqual(translationFiles);
      expect(prismaMock.translationFile.findMany).toHaveBeenCalledTimes(1);
      expect(prismaMock.translationFile.findMany).toHaveBeenCalledWith({
        where: {
          projectId: existingProject.id,
        },
        orderBy: {
          namespace: 'asc',
        },
        omit: {
          projectId: true,
        },
      });
    });

    it('should propagate NotFoundException when the project does not exist', async () => {
      projectServiceMock.findOne.mockRejectedValue(
        new NotFoundException('Project not found'),
      );

      await expect(service.findAll('test-slug')).rejects.toThrow(
        NotFoundException,
      );

      expect(prismaMock.translationFile.findMany).not.toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('should throw NotFoundException if project does not exist', async () => {
      projectServiceMock.findOne.mockRejectedValue(
        new NotFoundException('Project not found'),
      );

      await expect(
        service.findOne('slug-name', 'test-namespace'),
      ).rejects.toThrow(NotFoundException);

      expect(prismaMock.translationFile.findUnique).not.toHaveBeenCalled();
    });

    it('should throw NotFoundException if translation file does not exist', async () => {
      const existingProject = {
        id: 2,
        name: 'Test Two',
        slug: 'test-two',
        description: null,
        createdAt: '2026-11-07T10:42:40.397Z',
        updatedAt: '2026-11-07T14:06:25.400Z',
      };

      projectServiceMock.findOne.mockResolvedValue(existingProject);

      prismaMock.translationFile.findUnique.mockResolvedValue(null);

      await expect(
        service.findOne(existingProject.slug, 'nonexistent'),
      ).rejects.toThrow(NotFoundException);

      expect(prismaMock.translationFile.findUnique).toHaveBeenCalledTimes(1);
      expect(prismaMock.translationFile.findUnique).toHaveBeenCalledWith({
        where: {
          projectId_namespace: {
            namespace: 'nonexistent',
            projectId: existingProject.id,
          },
        },
      });
    });

    it('should return translation file', async () => {
      const existingProject = {
        id: 2,
        name: 'Test Two',
        slug: 'test-two',
        description: null,
        createdAt: '2026-11-07T10:42:40.397Z',
        updatedAt: '2026-11-07T14:06:25.400Z',
      };

      const existingTranslationFile = {
        id: 1,
        projectId: 2,
        namespace: 'test1',
        createdAt: '2026-11-07T10:42:40.397Z',
        updatedAt: '2026-11-07T14:06:25.400Z',
      };

      projectServiceMock.findOne.mockResolvedValue(existingProject);
      prismaMock.translationFile.findUnique.mockResolvedValue(
        existingTranslationFile,
      );

      const result = await service.findOne(
        existingProject.slug,
        existingTranslationFile.namespace,
      );

      expect(result).toEqual(existingTranslationFile);

      expect(prismaMock.translationFile.findUnique).toHaveBeenCalledTimes(1);
      expect(prismaMock.translationFile.findUnique).toHaveBeenCalledWith({
        where: {
          projectId_namespace: {
            namespace: existingTranslationFile.namespace,
            projectId: existingProject.id,
          },
        },
      });
    });
  });

  describe('findOneWithStatus', () => {
    const existingProject = {
      id: 2,
      name: 'Test Two',
      slug: 'test-two',
      description: null,
      createdAt: '2026-11-07T10:42:40.397Z',
      updatedAt: '2026-11-07T14:06:25.400Z',
    };

    it('returns DRAFT without querying keys or snapshots when the file was never published', async () => {
      const existingTranslationFile = {
        id: 1,
        namespace: 'test1',
        publishedAt: null,
      };
      projectServiceMock.findOne.mockResolvedValue(existingProject);
      prismaMock.translationFile.findUnique.mockResolvedValue(
        existingTranslationFile,
      );

      const result = await service.findOneWithStatus(
        existingProject.slug,
        existingTranslationFile.namespace,
      );

      expect(result).toEqual({
        ...existingTranslationFile,
        publicationStatus: PublicationStatus.DRAFT,
      });
      expect(prismaMock.translationKey.findMany).not.toHaveBeenCalled();
      expect(prismaMock.publishedTranslation.findMany).not.toHaveBeenCalled();
    });

    it('returns UNPUBLISHED_CHANGES when the draft differs from the published snapshot', async () => {
      const existingTranslationFile = {
        id: 1,
        namespace: 'test1',
        publishedAt: new Date('2026-12-01T00:00:00.000Z'),
      };
      projectServiceMock.findOne.mockResolvedValue(existingProject);
      prismaMock.translationFile.findUnique.mockResolvedValue(
        existingTranslationFile,
      );
      prismaMock.translationKey.findMany.mockResolvedValue([
        {
          path: ['button', 'save'],
          translationValues: [
            { text: 'Save changes', locale: { code: 'en-US' } },
          ],
        },
      ]);
      prismaMock.publishedTranslation.findMany.mockResolvedValue([
        { content: { button: { save: 'Save' } }, locale: { code: 'en-US' } },
      ]);

      const result = await service.findOneWithStatus(
        existingProject.slug,
        existingTranslationFile.namespace,
      );

      expect(result.publicationStatus).toBe(
        PublicationStatus.UNPUBLISHED_CHANGES,
      );
    });
  });

  describe('findAllWithStatus', () => {
    const existingProject = {
      id: 2,
      name: 'Test Two',
      slug: 'test-two',
      description: null,
      createdAt: '2026-11-07T10:42:40.397Z',
      updatedAt: '2026-11-07T14:06:25.400Z',
    };

    it('computes publication status for every file with a single batch query', async () => {
      const files = [
        { id: 1, namespace: 'never-published', publishedAt: null },
        {
          id: 2,
          namespace: 'in-sync',
          publishedAt: new Date('2026-12-01T00:00:00.000Z'),
        },
      ];
      projectServiceMock.findOne.mockResolvedValue(existingProject);
      prismaMock.translationFile.findMany.mockResolvedValue(files);
      prismaMock.translationKey.findMany.mockResolvedValue([
        {
          translationFileId: 2,
          path: ['a'],
          translationValues: [{ text: 'A', locale: { code: 'en-US' } }],
        },
      ]);
      prismaMock.publishedTranslation.findMany.mockResolvedValue([
        {
          translationFileId: 2,
          content: { a: 'A' },
          locale: { code: 'en-US' },
        },
      ]);

      const result = await service.findAllWithStatus(existingProject.slug);

      expect(result).toEqual([
        { ...files[0], publicationStatus: PublicationStatus.DRAFT },
        { ...files[1], publicationStatus: PublicationStatus.PUBLISHED },
      ]);
      expect(prismaMock.translationKey.findMany).toHaveBeenCalledTimes(1);
      expect(prismaMock.publishedTranslation.findMany).toHaveBeenCalledTimes(1);
    });

    it('returns an empty array without extra queries when the project has no files', async () => {
      projectServiceMock.findOne.mockResolvedValue(existingProject);
      prismaMock.translationFile.findMany.mockResolvedValue([]);

      const result = await service.findAllWithStatus(existingProject.slug);

      expect(result).toEqual([]);
      expect(prismaMock.translationKey.findMany).not.toHaveBeenCalled();
      expect(prismaMock.publishedTranslation.findMany).not.toHaveBeenCalled();
    });
  });

  describe('delete', () => {
    it('should throw NotFoundException if translation file does not exist', async () => {
      const existingProject = {
        id: 2,
        name: 'Test Two',
        slug: 'test-two',
        description: null,
        createdAt: '2026-11-07T10:42:40.397Z',
        updatedAt: '2026-11-07T14:06:25.400Z',
      };
      projectServiceMock.findOne.mockResolvedValue(existingProject);
      prismaMock.translationFile.findUnique.mockResolvedValue(null);

      await expect(
        service.delete(existingProject.slug, 'non-existing-file'),
      ).rejects.toThrow(NotFoundException);

      expect(prismaMock.translationFile.delete).not.toHaveBeenCalled();
    });

    it('should delete existing translation file', async () => {
      const existingProject = {
        id: 2,
        name: 'Test Two',
        slug: 'test-two',
        description: null,
        createdAt: '2026-11-07T10:42:40.397Z',
        updatedAt: '2026-11-07T14:06:25.400Z',
      };
      projectServiceMock.findOne.mockResolvedValue(existingProject);

      const existingTranslationFile = {
        id: 1,
        projectId: 2,
        namespace: 'test1',
        createdAt: '2026-11-07T10:42:40.397Z',
        updatedAt: '2026-11-07T14:06:25.400Z',
      };
      prismaMock.translationFile.findUnique.mockResolvedValue(
        existingTranslationFile,
      );
      prismaMock.translationFile.delete.mockResolvedValue(
        existingTranslationFile,
      );

      const result = await service.delete(
        existingProject.slug,
        existingTranslationFile.namespace,
      );

      expect(result).toBeUndefined();

      expect(prismaMock.translationFile.delete).toHaveBeenCalledTimes(1);
      expect(prismaMock.translationFile.delete).toHaveBeenCalledWith({
        where: {
          projectId_namespace: {
            namespace: existingTranslationFile.namespace,
            projectId: existingProject.id,
          },
        },
      });
    });
  });

  describe('update', () => {
    it('should throw NotFoundException if project does not exist', async () => {
      projectServiceMock.findOne.mockRejectedValue(
        new NotFoundException('Project does not exist'),
      );

      await expect(
        service.update('slug-name', 'test-namespace', {
          namespace: 'test-file',
        }),
      ).rejects.toThrow(NotFoundException);

      expect(prismaMock.translationFile.findUnique).not.toHaveBeenCalled();
    });

    it('should throw NotFoundException if translation file does not exist', async () => {
      const existingProject = {
        id: 2,
        name: 'Test Two',
        slug: 'test-two',
        description: null,
        createdAt: '2026-11-07T10:42:40.397Z',
        updatedAt: '2026-11-07T14:06:25.400Z',
      };
      projectServiceMock.findOne.mockResolvedValue(existingProject);
      prismaMock.translationFile.findUnique(null);

      await expect(
        service.update('test- slug', 'test-namespace', {
          namespace: 'test-file',
        }),
      ).rejects.toThrow(NotFoundException);

      expect(prismaMock.translationFile.update).not.toHaveBeenCalled();
    });

    it('should throw ConflictException if namespace already exists', async () => {
      const existingProject = {
        id: 2,
        name: 'Test Two',
        slug: 'test-two',
        description: null,
        createdAt: '2026-11-07T10:42:40.397Z',
        updatedAt: '2026-11-07T14:06:25.400Z',
      };
      projectServiceMock.findOne.mockResolvedValue(existingProject);

      const existingTranslationFile = {
        id: 1,
        projectId: 2,
        namespace: 'test1',
        createdAt: '2026-11-07T10:42:40.397Z',
        updatedAt: '2026-11-07T14:06:25.400Z',
      };
      prismaMock.translationFile.findUnique.mockResolvedValue(
        existingTranslationFile,
      );

      const prismaError = new PrismaClientKnownRequestError(
        'Unique constraint failed',
        { code: 'P2002', clientVersion: '7.0.0' },
      );

      prismaMock.translationFile.update.mockRejectedValue(prismaError);

      await expect(
        service.update(
          existingProject.slug,
          existingTranslationFile.namespace,
          {
            namespace: existingTranslationFile.namespace,
          },
        ),
      ).rejects.toThrow(ConflictException);

      expect(prismaMock.translationFile.update).toHaveBeenCalledTimes(1);
      expect(prismaMock.translationFile.update).toHaveBeenCalledWith({
        where: {
          projectId_namespace: {
            namespace: existingTranslationFile.namespace,
            projectId: existingProject.id,
          },
        },
        data: {
          namespace: existingTranslationFile.namespace,
        },
      });
    });

    it('should rethrow unexpected database error on update', async () => {
      const existingProject = {
        id: 2,
        name: 'Test Two',
        slug: 'test-two',
        description: null,
        createdAt: '2026-11-07T10:42:40.397Z',
        updatedAt: '2026-11-07T14:06:25.400Z',
      };

      projectServiceMock.findOne.mockResolvedValue(existingProject);

      const existingTranslationFile = {
        id: 1,
        projectId: 2,
        namespace: 'test1',
        createdAt: '2026-11-07T10:42:40.397Z',
        updatedAt: '2026-11-07T14:06:25.400Z',
      };
      prismaMock.translationFile.findUnique.mockResolvedValue(
        existingTranslationFile,
      );

      const databaseError = new Error('Database connection failed');
      prismaMock.translationFile.update.mockRejectedValue(databaseError);

      await expect(
        service.update(
          existingProject.slug,
          existingTranslationFile.namespace,
          { namespace: 'test-name' },
        ),
      ).rejects.toThrow(databaseError);

      expect(prismaMock.translationFile.update).toHaveBeenCalledTimes(1);
      expect(prismaMock.translationFile.update).toHaveBeenCalledWith({
        where: {
          projectId_namespace: {
            namespace: existingTranslationFile.namespace,
            projectId: existingProject.id,
          },
        },
        data: { namespace: 'test-name' },
      });
    });

    it('should update existing translation file', async () => {
      const existingProject = {
        id: 2,
        name: 'Test Two',
        slug: 'test-two',
        description: null,
        createdAt: '2026-11-07T10:42:40.397Z',
        updatedAt: '2026-11-07T14:06:25.400Z',
      };

      projectServiceMock.findOne.mockResolvedValue(existingProject);

      const existingTranslationFile = {
        id: 1,
        projectId: 2,
        namespace: 'test1',
        createdAt: '2026-11-07T10:42:40.397Z',
        updatedAt: '2026-11-07T14:06:25.400Z',
      };
      prismaMock.translationFile.findUnique.mockResolvedValue(
        existingTranslationFile,
      );

      const updatedTranslationFile = {
        id: 1,
        projectId: 2,
        namespace: 'test2',
        createdAt: '2026-11-07T10:42:40.397Z',
        updatedAt: '2026-11-08T14:06:25.400Z',
      };

      prismaMock.translationFile.update.mockResolvedValue(
        updatedTranslationFile,
      );

      const result = await service.update(
        existingProject.slug,
        existingTranslationFile.namespace,
        updatedTranslationFile,
      );

      expect(result).toEqual(updatedTranslationFile);

      expect(prismaMock.translationFile.update).toHaveBeenCalledTimes(1);
      expect(prismaMock.translationFile.update).toHaveBeenCalledWith({
        data: updatedTranslationFile,
        where: {
          projectId_namespace: {
            namespace: existingTranslationFile.namespace,
            projectId: existingProject.id,
          },
        },
      });
    });
  });
});
