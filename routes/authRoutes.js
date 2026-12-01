const express = require('express');
const bcrypt = require('bcryptjs');
const { Prisma } = require('@prisma/client');
const {
  clearAuthCookie,
  getJwtSecret,
  requireAuth,
  requireTrustedOrigin,
  setAuthCookie,
} = require('../middleware/auth');

const userSelect = {
  id: true,
  firstName: true,
  lastName: true,
  email: true,
  phone: true,
  dateOfBirth: true,
  createdAt: true,
};

function createAuthRouter(prisma) {
  const router = express.Router();

  router.post('/signup', requireTrustedOrigin, async (req, res) => {
    const {
      firstName,
      lastName,
      email,
      phone,
      dateOfBirth,
      password,
    } = req.body ?? {};

    const fields = [firstName, lastName, email, phone, dateOfBirth, password];
    if (!fields.every((value) => typeof value === 'string' && value.trim())) {
      return res.status(400).json({ error: 'All signup fields are required' });
    }

    if (
      typeof password !== 'string' ||
      password.length < 8 ||
      Buffer.byteLength(password, 'utf8') > 72
    ) {
      return res.status(400).json({
        error: 'Password must be at least 8 characters and no more than 72 bytes',
      });
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateOfBirth)) {
      return res.status(400).json({ error: 'Enter a valid date of birth' });
    }

    const birthDate = new Date(`${dateOfBirth}T00:00:00.000Z`);
    if (
      Number.isNaN(birthDate.getTime()) ||
      birthDate.toISOString().slice(0, 10) !== dateOfBirth ||
      birthDate > new Date()
    ) {
      return res.status(400).json({ error: 'Enter a valid date of birth' });
    }

    const secret = getJwtSecret(res);
    if (!secret) {
      return;
    }

    try {
      const passwordHash = await bcrypt.hash(password, 12);
      const user = await prisma.user.create({
        data: {
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          email: email.trim().toLowerCase(),
          phone: phone.trim(),
          dateOfBirth: birthDate,
          passwordHash,
        },
        select: userSelect,
      });

      setAuthCookie(res, user.id, secret);
      return res.status(201).json({ user });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        return res.status(409).json({
          error: 'An account with this email already exists',
        });
      }

      console.error('Failed to sign up:', error);
      return res.status(500).json({ error: 'Failed to create account' });
    }
  });

  router.post('/login', requireTrustedOrigin, async (req, res) => {
    const { email, password } = req.body ?? {};
    if (
      typeof email !== 'string' ||
      !email.trim() ||
      typeof password !== 'string' ||
      !password
    ) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const secret = getJwtSecret(res);
    if (!secret) {
      return;
    }

    try {
      const user = await prisma.user.findUnique({
        where: { email: email.trim().toLowerCase() },
        select: { ...userSelect, passwordHash: true },
      });

      if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
        return res.status(401).json({ error: 'Invalid email or password' });
      }

      setAuthCookie(res, user.id, secret);
      const { passwordHash, ...safeUser } = user;
      return res.json({ user: safeUser });
    } catch (error) {
      console.error('Failed to log in:', error);
      return res.status(500).json({ error: 'Failed to log in' });
    }
  });

  router.get('/me', requireAuth, async (req, res) => {
    try {
      const user = await prisma.user.findUnique({
        where: { id: req.userId },
        select: userSelect,
      });

      if (!user) {
        clearAuthCookie(res);
        return res.status(401).json({ error: 'Authentication required' });
      }

      return res.json({ user });
    } catch (error) {
      console.error('Failed to fetch authenticated user:', error);
      return res.status(500).json({ error: 'Failed to fetch account' });
    }
  });

  router.post('/logout', requireTrustedOrigin, (req, res) => {
    clearAuthCookie(res);
    return res.status(204).end();
  });

  return router;
}

module.exports = createAuthRouter;
