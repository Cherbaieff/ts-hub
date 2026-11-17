import { PrismaService } from 'src/prisma/prisma.service';

export function createTestPrismaService(): PrismaService {
  if (!process.env.DATABASE_URL?.includes('translation_hub_test')) {
    throw new Error(
      'Refusing to run integration tests: DATABASE_URL does not point at the test database. ' +
        'Run via `pnpm test:integration` / `pnpm test:e2e` (DOTENV_CONFIG_PATH=.env.test).',
    );
  }

  return new PrismaService();
}

export async function resetDatabase(prisma: PrismaService): Promise<void> {
  const tables = await prisma.$queryRaw<{ tablename: string }[]>`
    SELECT tablename FROM pg_tables
    WHERE schemaname = 'public' AND tablename != '_prisma_migrations'
  `;

  if (tables.length === 0) return;

  const tableList = tables.map((t) => `"${t.tablename}"`).join(', ');

  await prisma.$executeRawUnsafe(
    `TRUNCATE TABLE ${tableList} RESTART IDENTITY CASCADE`,
  );
}

export async function assertTestDatabase(prisma: PrismaService): Promise<void> {
  if (process.env.NODE_ENV !== 'test') {
    throw new Error('NODE_ENV must be test');
  }

  const rows = await prisma.$queryRaw<
    { current_database: string }[]
  >`SELECT current_database()`;

  if (rows[0]?.current_database !== 'translation_hub_test') {
    throw new Error('Connected to wrong database');
  }
}
