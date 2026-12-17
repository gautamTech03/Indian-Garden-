
import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { prisma } from './lib/prisma.js';

const createAdmin = async () => {
  try {
    const name = process.env.ADMIN_NAME?.trim();
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;

    if (!name || !email || !password) {
      throw new Error('Admin details are missing from .env');
    }

    if (password.length < 12) {
      throw new Error('Password must contain at least 12 characters.');
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const admin = await prisma.admin.upsert({
      where: { email },
      update: {
        name,
        password: hashedPassword,
        isActive: true,
      },
      create: {
        name,
        email,
        password: hashedPassword,
      },
      select: {
        id: true,
        name: true,
        email: true,
      },
    });

    console.log('Admin account created successfully!');
    console.log('Name:', admin.name);
    console.log('Email:', admin.email);
  } catch (error) {
    console.error('Admin creation failed:', error);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
};

createAdmin();
