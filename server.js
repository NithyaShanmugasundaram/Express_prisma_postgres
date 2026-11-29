require('dotenv').config();

const express = require('express');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const { PrismaClient } = require('@prisma/client');

const app = express();
const prisma = new PrismaClient();

app.use(cors({
  origin: process.env.FRONTEND_ORIGIN || 'http://localhost:5173',
  credentials: true,
}));

app.get('/', (req, res) => {
  res.send('Hello World');
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.get('/products', async (req, res) => {
  console.log('Products request:', req.method, req.originalUrl);
  try {
    const products = await prisma.product.findMany({
      select: {
        id: true,
        name: true,
        price: true,
        imageUrl: true,
      },
      orderBy: { createdAt: 'desc' },
    });
 console.log({products})
    res.json(products);
  } catch (error) {
    console.error('Failed to fetch products:', error);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});
app.get('/products/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const product = await prisma.product.findUnique({
      where: { id },
    });
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json(product);
  } catch (error) {
    console.error('Failed to fetch product:', error);
    res.status(500).json({ error: 'Failed to fetch product' });
  }
});
app.post('/signup', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const signup = await prisma.signup.create({
      data: {
        name,
        email,
        password,
      },
    });
    res.json(signup);
  } catch (error) {
    console.error('Failed to create signup:', error);
    res.status(500).json({ error: 'Failed to create signup' });
  }
});

       


app.listen(3000, () => {
  console.log('Server is running on port 3000');
});

module.exports = app;