
import 'dotenv/config';
import { prisma } from './lib/prisma.js';

const categories = [
  // Flower types
  { name: 'Roses', type: 'FLOWER_TYPE', sortOrder: 1 },
  { name: 'Lilies', type: 'FLOWER_TYPE', sortOrder: 2 },
  { name: 'Orchids', type: 'FLOWER_TYPE', sortOrder: 3 },
  { name: 'Tulips', type: 'FLOWER_TYPE', sortOrder: 4 },
  { name: 'Sunflowers', type: 'FLOWER_TYPE', sortOrder: 5 },
  { name: 'Carnations', type: 'FLOWER_TYPE', sortOrder: 6 },
  { name: 'Mixed Bouquets', type: 'FLOWER_TYPE', sortOrder: 7 },

  // Occasions
  { name: 'Birthday Flowers', type: 'OCCASION', sortOrder: 1 },
  { name: 'Anniversary Flowers', type: 'OCCASION', sortOrder: 2 },
  { name: 'Wedding Flowers', type: 'OCCASION', sortOrder: 3 },
  { name: "Valentine's Day", type: 'OCCASION', sortOrder: 4 },
  { name: "Mother's Day", type: 'OCCASION', sortOrder: 5 },
  { name: 'Congratulations', type: 'OCCASION', sortOrder: 6 },
  { name: 'Sympathy Flowers', type: 'OCCASION', sortOrder: 7 },
];

async function main() {
  for (const category of categories) {
    await prisma.category.upsert({
      where: {
        name_type: {
          name: category.name,
          type: category.type,
        },
      },
      update: {
        isActive: true,
        sortOrder: category.sortOrder,
      },
      create: {
        ...category,
        isActive: true,
      },
    });
  }

  console.log('Successfully seeded 14 Indian Garden categories.');
}

main()
  .catch((error) => {
    console.error('Category seeding failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
