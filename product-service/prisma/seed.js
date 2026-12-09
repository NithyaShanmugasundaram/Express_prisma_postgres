const path = require('node:path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const demoProducts = [
  {
    id: '00000000-0000-4000-8000-000000000001',
    name: 'Everyday Ceramic Mug',
    description: 'A simple glazed stoneware mug for coffee or tea.',
    price: '14.99',
  },
  {
    id: '00000000-0000-4000-8000-000000000002',
    name: 'Canvas Market Tote',
    description: 'A reusable canvas tote with reinforced handles.',
    price: '24.50',
  },
  {
    id: '00000000-0000-4000-8000-000000000003',
    name: 'Soft Knit Throw',
    description: 'A lightweight textured throw for the sofa or bed.',
    price: '64.00',
  },
  {
    id: '00000000-0000-4000-8000-000000000004',
    name: 'Minimal Desk Lamp',
    description: 'A compact lamp for a calm, well-lit workspace.',
    price: '39.95',
  },
  {
    id: '00000000-0000-4000-8000-000000000005',
    name: 'Ceramic Plant Pot',
    description: 'A matte ceramic planter with a matching drainage tray.',
    price: '18.00',
  },
  {
    id: '00000000-0000-4000-8000-000000000006',
    name: 'Insulated Water Bottle',
    description: 'A stainless steel bottle for everyday hydration.',
    price: '27.50',
  },
];

async function main() {
  const result = await prisma.product.createMany({
    data: demoProducts,
    skipDuplicates: true,
  });
  console.log(`Added ${result.count} demo products; existing demo rows were skipped.`);
}

main()
  .catch((error) => {
    console.error('Failed to add demo products:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
