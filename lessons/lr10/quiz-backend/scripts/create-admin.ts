import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const admin = await prisma.user.upsert({
    where: { githubId: 'admin' },
    update: { role: 'admin' },
    create: {
      email: 'admin@example.com',
      name: 'Admin',
      githubId: 'admin',
      role: 'admin',
    },
  });

  console.log('Admin created:', admin);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());