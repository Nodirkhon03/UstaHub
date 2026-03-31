import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const categories = [
  { name: 'Plumbing', icon: 'wrench' },
  { name: 'Electrical', icon: 'bolt' },
  { name: 'AC Repair', icon: 'snowflake' },
  { name: 'Painting', icon: 'paint-roller' },
  { name: 'Furniture Assembly', icon: 'hammer' },
  { name: 'Cleaning', icon: 'sparkles' },
  { name: 'Moving', icon: 'truck' },
  { name: 'Handyman', icon: 'toolbox' },
];

async function main() {
  for (const category of categories) {
    await prisma.category.upsert({
      where: { name: category.name },
      update: { icon: category.icon },
      create: category,
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error('Failed to seed categories', error);
    await prisma.$disconnect();
    process.exit(1);
  });
