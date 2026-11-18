import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from 'generated/prisma/client';

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({ adapter });

async function main() {
  const locales = [
    { code: 'en-US', name: 'English (US)', direction: 'LTR' as const },
    { code: 'es-US', name: 'Spanish (US)', direction: 'LTR' as const },
    { code: 'ar-SA', name: 'Arabic (Saudi Arabia)', direction: 'RTL' as const },
  ];

  for (const locale of locales) {
    await prisma.locale.upsert({
      where: { code: locale.code },
      update: { name: locale.name, direction: locale.direction },
      create: locale,
    });
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
