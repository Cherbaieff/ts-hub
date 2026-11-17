import { Test, TestingModule } from '@nestjs/testing';
import { ProjectsService } from './projects.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { assertTestDatabase } from 'test/integration/prisma-test.helper';
import { randomUUID } from 'node:crypto';

describe('ProjectsService Integration', () => {
  let moduleRef: TestingModule;
  let service: ProjectsService;
  let prisma: PrismaService;

  beforeAll(async () => {
    moduleRef = await Test.createTestingModule({
      providers: [PrismaService, ProjectsService],
    }).compile();
    service = moduleRef.get(ProjectsService);
    prisma = moduleRef.get(PrismaService);
    await prisma.$connect();

    await assertTestDatabase(prisma);
  });

  afterAll(async () => {
    if (moduleRef) await moduleRef.close();
  });

  describe('findAll', () => {
    it('should return projects if they exist', async () => {
      const projects = Array.from({ length: 2 }, (_, idx) => ({
        slug: `integration-${randomUUID()}`,
        name: `integration-project-${idx}`,
      }));

      const createdProject = await prisma.project.createManyAndReturn({
        data: projects,
      });
      const result = await service.findAll();

      try {
        for (const project of createdProject) {
          expect(result).toContainEqual(
            expect.objectContaining({
              id: project.id,
              name: project.name,
              slug: project.slug,
            }),
          );
        }
      } finally {
        await prisma.project.deleteMany({
          where: {
            id: {
              in: createdProject.map((project) => project.id),
            },
          },
        });
      }
    });
  });
});
