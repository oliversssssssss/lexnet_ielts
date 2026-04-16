import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  await prisma.user.upsert({
    where: {
      email: 'local-owner@lexnet.local'
    },
    update: {
      displayName: 'Local Owner'
    },
    create: {
      id: 'local-owner',
      email: 'local-owner@lexnet.local',
      displayName: 'Local Owner'
    }
  });
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
