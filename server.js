require('dotenv').config();

const express = require('express');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const { PrismaClient } = require('@prisma/client');
const createAuthRouter = require('./routes/authRoutes');
const createOrderRouter = require('./routes/orderRoutes');
const { getFrontendOrigin } = require('./middleware/auth');

const app = express();
const prisma = new PrismaClient();

app.use(cors({
  origin: getFrontendOrigin(),
  credentials: true,
}));
app.use(express.json());
app.use(cookieParser());
app.use('/auth', createAuthRouter(prisma));
app.use('/orders', createOrderRouter());

app.get('/', (req, res) => {
  res.send('Hello World');
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.listen(3000, () => {
  console.log('Server is running on port 3000');
});

module.exports = app;