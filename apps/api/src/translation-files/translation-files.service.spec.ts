import { Test } from '@nestjs/testing';
import { TranslationFilesService } from './translation-files.service';
import { ProjectsService } from 'src/projects/projects.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/client';

describe('TranslationFilesService', () => {
  let service: TranslationFilesService;

  const prismaMock = {
    translationFile: {
      create: jest.fn(),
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
});
