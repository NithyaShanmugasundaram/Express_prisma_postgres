require('dotenv').config();

const { PrismaClient } = require('@prisma/client');

const sourceUrl = process.env.SOURCE_DATABASE_URL;
if (!sourceUrl) {
  console.error('SOURCE_DATABASE_URL is required to copy existing products');
  process.exit(1);
}

const sourcePrisma = new PrismaClient({
  datasources: { db: { url: sourceUrl } },
});
const catalogPrisma = new PrismaClient();

async function main() {
  const products = await sourcePrisma.product.findMany();
  const result = await catalogPrisma.product.createMany({
    data: products,
    skipDuplicates: true,
  });

  console.log(
    `Copied ${result.count} new products; ${products.length - result.count} already existed.`,
  );
}

main()
  .catch((error) => {
    console.error('Failed to copy products:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await Promise.all([
      sourcePrisma.$disconnect(),
      catalogPrisma.$disconnect(),
    ]);
  });
