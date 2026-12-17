
import 'dotenv/config';
import { PrismaClient } from '../generated/prisma/client.ts';
import { PrismaPg } from '@prisma/adapter-pg';
import { products } from '../../frontend/src/data/products.js';

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({
  adapter,
});

async function seedProducts() {
  try {
    for (const product of products) {
      await prisma.product.upsert({
        where: {
          id: product.id,
        },
        update: {
          name: product.name,
          category: product.category,
          price: product.price,
          originalPrice: product.originalPrice,
          rating: product.rating,
          image: product.image,
          badge: product.badge || null,
          stock: product.stock,
          isAvailable: product.isAvailable,
          isActive: product.isActive,
        },
        create: {
          id: product.id,
          name: product.name,
          category: product.category,
          price: product.price,
          originalPrice: product.originalPrice,
          rating: product.rating,
          image: product.image,
          badge: product.badge || null,
          stock: product.stock,
          isAvailable: product.isAvailable,
          isActive: product.isActive,
        },
      });
    }

    console.log(`Successfully imported ${products.length} products!`);
  } catch (error) {
    console.error('Product import failed:', error);
  } finally {
    await prisma.$disconnect();
  }
}

seedProducts();
