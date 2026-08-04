import { PrismaClient } from '@prisma/client';
import { templates } from '@flowengine/core';

const prisma = new PrismaClient();

async function main() {
  console.log(`Seeding ${templates.length} templates into the marketplace...`);

  // Seed a demo user
  const admin = await prisma.user.upsert({
    where: { email: 'admin@flowengine.dev' },
    update: {},
    create: {
      email: 'admin@flowengine.dev',
      name: 'flowengine Admin',
      role: 'ADMIN',
    },
  });
  console.log('Admin user ready:', admin.email);

  // Seed marketplace items for the core templates
  let seeded = 0;
  for (const t of templates) {
    const exists = await prisma.marketplaceItem.findUnique({ where: { templateId: t.id } });
    if (!exists) {
      await prisma.marketplaceItem.create({
        data: {
          templateId: t.id,
          name: t.name,
          description: t.description,
          category: t.category,
          authorId: admin.id,
          verified: t.verified ?? false,
          stars: t.stars,
          downloads: t.downloads,
          rating: 4.5,
          ratingCount: Math.floor(Math.random() * 80) + 5,
          definition: t as unknown as object,
        },
      });
      seeded++;
    }
  }
  console.log(`Seeded ${seeded} marketplace items.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
