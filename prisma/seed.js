require('dotenv').config();

const { Prisma, PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const products = [
  {
    id: '10000000-0000-4000-8000-000000000001',
    name: 'Canvas Everyday Tote',
    description: 'A sturdy cotton tote for daily errands.',
    price: new Prisma.Decimal('24.00'),
    imageUrl: null,
  },
  {
    id: '10000000-0000-4000-8000-000000000002',
    name: 'Ceramic Travel Mug',
    description: 'A reusable mug with a simple, comfortable grip.',
    price: new Prisma.Decimal('18.50'),
    imageUrl: null,
  },
  {
    id: '10000000-0000-4000-8000-000000000003',
    name: 'Linen Desk Organizer',
    description: 'A compact organizer for a tidier workspace.',
    price: new Prisma.Decimal('32.00'),
    imageUrl: null,
  },
  {
    id: '10000000-0000-4000-8000-000000000004',
    name: 'Reusable Water Bottle',
    description: 'A lightweight bottle for everyday use.',
    price: new Prisma.Decimal('21.00'),
    imageUrl: null,
  },
];

async function main() {
  for (const product of products) {
    const { id, ...data } = product;
    await prisma.product.upsert({
      where: { id },
      update: data,
      create: product,
    });
  }

  console.log(`Seeded ${products.length} products.`);
}

main()
  .catch((error) => {
    console.error('Failed to seed products:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
