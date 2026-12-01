import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import {
  authenticateToken,
  signAuthToken,
  type AuthenticatedRequest
} from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';

const router = Router();

const RegisterSchema = z.object({
  email: z.string().trim().email('Valid email is required').toLowerCase(),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters')
    .max(100),
  fullName: z.string().trim().min(2, 'Full name is required').max(120)
});

const LoginSchema = z.object({
  email: z.string().trim().email('Valid email is required').toLowerCase(),
  password: z.string().min(1, 'Password is required')
});

router.post('/register', async (req, res, next) => {
  try {
    const body = RegisterSchema.parse(req.body);
    const existing = await prisma.user.findUnique({
      where: { email: body.email }
    });

    if (existing) {
      throw new AppError('An account with this email already exists.', 409);
    }

    const passwordHash = await bcrypt.hash(body.password, 10);

    const user = await prisma.user.create({
      data: {
        email: body.email,
        passwordHash,
        profile: {
          create: {
            fullName: body.fullName,
            education: '',
            certifications: [],
            projects: [],
            careerInterests: [],
            onboardingCompleted: false
          }
        }
      },
      include: {
        profile: {
          include: { selectedRole: true }
        }
      }
    });

    const token = signAuthToken({ userId: user.id, email: user.email });

    res.status(201).json({
      token,
      user: {
        id: user.id,
        email: user.email,
        createdAt: user.createdAt,
        profile: user.profile
      }
    });
  } catch (err) {
    next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const body = LoginSchema.parse(req.body);

    const user = await prisma.user.findUnique({
      where: { email: body.email },
      include: {
        profile: {
          include: { selectedRole: true }
        }
      }
    });

    if (!user) {
      throw new AppError('Invalid email or password.', 401);
    }

    const validPassword = await bcrypt.compare(body.password, user.passwordHash);
    if (!validPassword) {
      throw new AppError('Invalid email or password.', 401);
    }

    const token = signAuthToken({ userId: user.id, email: user.email });

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        createdAt: user.createdAt,
        profile: user.profile
      }
    });
  } catch (err) {
    next(err);
  }
});

router.post('/logout', (_req, res) => {
  res.json({ message: 'Signed out successfully.' });
});

router.get('/me', authenticateToken, async (req: AuthenticatedRequest, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.userId },
      select: {
        id: true,
        email: true,
        createdAt: true,
        profile: {
          include: {
            selectedRole: {
              include: { roleSkills: true }
            }
          }
        }
      }
    });

    if (!user) {
      throw new AppError('User account not found.', 404);
    }

    res.json({ user });
  } catch (err) {
    next(err);
  }
});

export default router;
