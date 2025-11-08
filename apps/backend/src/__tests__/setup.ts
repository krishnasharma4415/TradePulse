import { prisma } from '../db/prisma';

beforeAll(async () => {
  process.env.NODE_ENV = 'test';
  process.env.JWT_SECRET = 'test-secret';
  process.env.DATABASE_URL = 'postgresql://test:test@localhost:5432/tradepulse_test';
});

afterAll(async () => {
  await prisma.$disconnect();
});

beforeEach(async () => {
  await prisma.user.deleteMany();
  await prisma.portfolio.deleteMany();
  await prisma.marketData.deleteMany();
  await prisma.newsCache.deleteMany();
});