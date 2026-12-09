require('dotenv').config();

const express = require('express');
const cors = require('cors');
const { PrismaClient } = require('@prisma/client');

const app = express();
const prisma = new PrismaClient();

function getFrontendOrigin() {
  const configuredOrigin =
    process.env.FRONTEND_ORIGIN || 'http://localhost:5173';
  return new URL(configuredOrigin).origin;
}

app.use(cors({
  origin: getFrontendOrigin(),
  credentials: true,
}));

app.get('/', (req, res) => {
  res.send('Product Catalog Service');
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.get('/products', async (req, res) => {
  const search = req.query.search;
  if (search !== undefined && typeof search !== 'string') {
    return res.status(400).json({ error: 'Search must be a single text value' });
  }

  const searchTerm = search?.trim() || '';
  if (searchTerm.length > 100) {
    return res.status(400).json({ error: 'Search must be 100 characters or fewer' });
  }

  try {
    const products = await prisma.product.findMany({
      where: searchTerm
        ? {
            OR: [
              { name: { contains: searchTerm, mode: 'insensitive' } },
              { description: { contains: searchTerm, mode: 'insensitive' } },
            ],
          }
        : undefined,
      select: {
        id: true,
        name: true,
        price: true,
        imageUrl: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return res.json(products);
  } catch (error) {
    console.error('Failed to fetch products:', error);
    return res.status(500).json({ error: 'Failed to fetch products' });
  }
});

app.get('/products/:id', async (req, res) => {
  try {
    const product = await prisma.product.findUnique({
      where: { id: req.params.id },
    });

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    return res.json(product);
  } catch (error) {
    console.error('Failed to fetch product:', error);
    return res.status(500).json({ error: 'Failed to fetch product' });
  }
});

if (require.main === module) {
  const port = process.env.PORT || 3001;
  app.listen(port, () => {
    console.log(`Product Catalog Service is running on port ${port}`);
  });
}

module.exports = app;
