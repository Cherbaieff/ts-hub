import { Test } from '@nestjs/testing';
import { ProjectsService } from './projects.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/client';

describe('Projects Service', () => {
  let service: ProjectsService;

  const prismaMock = {
    project: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
      delete: jest.fn(),
      update: jest.fn(),
    },
  };

  beforeEach(async () => {
    jest.resetAllMocks();

    const moduleRef = await Test.createTestingModule({
      providers: [
        ProjectsService,
        {
          provide: PrismaService,
          useValue: prismaMock,
        },
      ],
    }).compile();

    service = moduleRef.get(ProjectsService);
  });

  describe('findAll', () => {
    it('should return all projects', async () => {
      const projectsMock = [
        {
          id: 1,
          name: 'Test One',
          slug: 'test-one',
          description: 'TEST 1',
          createdAt: '2026-11-07T10:42:40.397Z',
          updatedAt: '2026-11-07T14:06:25.400Z',
        },
        {
          id: 2,
          name: 'Test Two',
          slug: 'test-two',
          description: 'TEST 2',
          createdAt: '2026-12-07T10:42:40.397Z',
          updatedAt: '2026-12-07T14:06:25.400Z',
        },
      ];
      prismaMock.project.findMany.mockResolvedValue(projectsMock);

      const result = await service.findAll();

      expect(result).toEqual(projectsMock);

      expect(prismaMock.project.findMany).toHaveBeenCalledTimes(1);
      expect(prismaMock.project.findMany).toHaveBeenCalledWith({
        orderBy: { name: 'asc' },
      });
    });
  });

  describe('findOne', () => {
    it('return one project by unique slug', async () => {
      const projectMock = {
        id: 1,
        name: 'Test One',
        slug: 'test-one',
        description: 'TEST 1',
        createdAt: '2026-11-07T10:42:40.397Z',
        updatedAt: '2026-11-07T14:06:25.400Z',
      };

      prismaMock.project.findUnique.mockResolvedValue(projectMock);

      const result = await service.findOne('test-one');

      expect(result).toEqual(projectMock);
      expect(prismaMock.project.findUnique).toHaveBeenCalledTimes(1);
      expect(prismaMock.project.findUnique).toHaveBeenCalledWith({
        where: { slug: 'test-one' },
      });
    });

    it('should throw NotFoundException when the project does not exist', async () => {
      prismaMock.project.findUnique.mockResolvedValue(null);

      await expect(service.findOne('no-slug')).rejects.toThrow(
        NotFoundException,
      );

      expect(prismaMock.project.findUnique).toHaveBeenCalledTimes(1);
      expect(prismaMock.project.findUnique).toHaveBeenCalledWith({
        where: { slug: 'no-slug' },
      });
    });
  });

  describe('create', () => {
    it('should create the project', async () => {
      const projectMock = {
        id: 1,
        name: 'Test Two',
        slug: 'test-two',
        description: null,
        createdAt: '2026-11-07T10:42:40.397Z',
        updatedAt: '2026-11-07T14:06:25.400Z',
      };
      prismaMock.project.create.mockResolvedValue(projectMock);

      const result = await service.create({
        name: projectMock.name,
        slug: projectMock.slug,
      });

      expect(result).toEqual(projectMock);

      expect(prismaMock.project.create).toHaveBeenCalledTimes(1);
      expect(prismaMock.project.create).toHaveBeenCalledWith({
        data: {
          name: projectMock.name,
          slug: projectMock.slug,
        },
      });
    });

    it('should throw the error on adding unique slug', async () => {
      const prismaError = new PrismaClientKnownRequestError(
        'Unique constraint failed',
        {
          code: 'P2002',
          clientVersion: '7.0.0',
        },
      );

      prismaMock.project.create.mockRejectedValue(prismaError);

      await expect(
        service.create({ name: 'test', slug: 'test-one' }),
      ).rejects.toThrow(ConflictException);
    });

    it('should rethrow unexpected database error on create', async () => {
      const databaseError = new Error('Database connection lost');
      prismaMock.project.create.mockRejectedValue(databaseError);

      await expect(
        service.create({
          name: 'Test Project',
          slug: 'test-project',
        }),
      ).rejects.toBe(databaseError);

      expect(prismaMock.project.create).toHaveBeenCalledTimes(1);
    });
  });

  describe('delete', () => {
    it('should throw NotFoundException when the project does not exist', async () => {
      await expect(service.delete('qwerty')).rejects.toThrow(NotFoundException);

      expect(prismaMock.project.delete).not.toHaveBeenCalled();
      expect(prismaMock.project.findUnique).toHaveBeenCalledTimes(1);
      expect(prismaMock.project.findUnique).toHaveBeenCalledWith({
        where: { slug: 'qwerty' },
      });
    });

    it('should delete the project', async () => {
      const projectMock = {
        id: 1,
        name: 'Test One',
        slug: 'test-one',
        description: 'TEST 1',
        createdAt: new Date('2026-11-07T10:42:40.397Z'),
        updatedAt: new Date('2026-11-07T14:06:25.400Z'),
      };

      prismaMock.project.findUnique.mockResolvedValue(projectMock);

      prismaMock.project.delete.mockResolvedValue(projectMock);

      const result = await service.delete('test-one');

      expect(result).toBeUndefined();

      expect(prismaMock.project.findUnique).toHaveBeenCalledTimes(1);
      expect(prismaMock.project.findUnique).toHaveBeenCalledWith({
        where: { slug: 'test-one' },
      });

      expect(prismaMock.project.delete).toHaveBeenCalledTimes(1);
      expect(prismaMock.project.delete).toHaveBeenCalledWith({
        where: { slug: 'test-one' },
      });
    });
  });

  describe('update', () => {
    it('should throw NotFoundException when the project does not exist', async () => {
      prismaMock.project.findUnique.mockResolvedValue(null);

      await expect(
        service.update('qwerty', { name: 'test one' }),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw ConflictException when slug already exists', async () => {
      const prismaError = new PrismaClientKnownRequestError(
        'Unique constraint failed',
        {
          code: 'P2002',
          clientVersion: '7.0.0',
        },
      );

      const existingProject = {
        id: 1,
        name: 'Test One',
        slug: 'test-one',
        description: 'TEST 1',
        createdAt: new Date('2026-11-07T10:42:40.397Z'),
        updatedAt: new Date('2026-11-07T14:06:25.400Z'),
      };

      const updateProjectDto = {
        slug: 'already-existing-slug',
      };

      prismaMock.project.findUnique.mockResolvedValue(existingProject);

      prismaMock.project.update.mockRejectedValue(prismaError);

      await expect(
        service.update('test-one', updateProjectDto),
      ).rejects.toThrow(ConflictException);

      expect(prismaMock.project.update).toHaveBeenCalledTimes(1);
      expect(prismaMock.project.update).toHaveBeenCalledWith({
        where: { slug: 'test-one' },
        data: updateProjectDto,
      });
    });

    it('should update the project', async () => {
      const existingProject = {
        id: 1,
        name: 'Test One',
        slug: 'test-one',
        description: 'TEST 1',
        createdAt: new Date('2026-11-07T10:42:40.397Z'),
        updatedAt: new Date('2026-11-07T14:06:25.400Z'),
      };

      const updateProjectDto = {
        name: 'Updated Project',
      };

      const updatedProject = {
        ...existingProject,
        name: 'Updated Project',
        updatedAt: new Date('2026-11-08T10:00:00.000Z'),
      };

      prismaMock.project.findUnique.mockResolvedValue(existingProject);

      prismaMock.project.update.mockResolvedValue(updatedProject);

      const result = await service.update('test-one', updateProjectDto);

      expect(result).toEqual(updatedProject);

      expect(prismaMock.project.findUnique).toHaveBeenCalledWith({
        where: { slug: 'test-one' },
      });

      expect(prismaMock.project.update).toHaveBeenCalledWith({
        where: { slug: 'test-one' },
        data: updateProjectDto,
      });

      expect(prismaMock.project.update).toHaveBeenCalledTimes(1);
    });

    it('should rethrow unexpected database error on update', async () => {
      const existingProject = {
        id: 1,
        name: 'Test One',
        slug: 'test-one',
        description: 'TEST 1',
        createdAt: new Date('2026-11-07T10:42:40.397Z'),
        updatedAt: new Date('2026-11-07T14:06:25.400Z'),
      };

      const updateProjectDto = {
        name: 'Updated Project',
      };

      const databaseError = new Error('Database connection lost');
      prismaMock.project.findUnique.mockResolvedValue(existingProject);
      prismaMock.project.update.mockRejectedValue(databaseError);

      const updatedProject = { ...existingProject, ...updateProjectDto };
      await expect(
        service.update('error-slug', updatedProject),
      ).rejects.toThrow(databaseError);

      expect(prismaMock.project.update).toHaveBeenCalledWith({
        where: { slug: 'error-slug' },
        data: updatedProject,
      });

      expect(prismaMock.project.update).toHaveBeenCalledTimes(1);
    });
  });
});
