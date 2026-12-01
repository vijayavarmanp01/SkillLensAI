import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { authenticateToken, type AuthenticatedRequest } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { analyzeSkillGaps } from '../services/skillGapEngine.js';
import { recordUserProgressSnapshot } from '../services/progressService.js';

const router = Router();

router.get('/', async (_req, res, next) => {
  try {
    const roles = await prisma.careerRole.findMany({
      include: {
        roleSkills: {
          orderBy: { weight: 'desc' }
        }
      },
      orderBy: { title: 'asc' }
    });
    res.json({ roles });
  } catch (err) {
    next(err);
  }
});

router.get('/:slugOrId', async (req, res, next) => {
  try {
    const slugOrId = String(req.params.slugOrId);
    const role = await prisma.careerRole.findFirst({
      where: {
        OR: [{ id: slugOrId }, { slug: slugOrId }]
      },
      include: {
        roleSkills: {
          orderBy: { weight: 'desc' }
        }
      }
    });

    if (!role) {
      throw new AppError('Career role not found.', 404);
    }

    res.json({ role });
  } catch (err) {
    next(err);
  }
});

const SelectRoleSchema = z.object({
  roleId: z.string().trim().min(1)
});

router.post('/select', authenticateToken, async (req: AuthenticatedRequest, res, next) => {
  try {
    const { roleId } = SelectRoleSchema.parse(req.body);
    const userId = req.user!.userId;

    const role = await prisma.careerRole.findFirst({
      where: { OR: [{ id: roleId }, { slug: roleId }] },
      include: { roleSkills: true }
    });

    if (!role) {
      throw new AppError('Career role not found.', 404);
    }

    const profile = await prisma.profile.update({
      where: { userId },
      data: { selectedRoleId: role.id },
      include: {
        selectedRole: {
          include: { roleSkills: true }
        }
      }
    });

    const userSkills = await prisma.userSkill.findMany({ where: { userId } });
    const analysis = analyzeSkillGaps(role.roleSkills, userSkills);

    await recordUserProgressSnapshot({
      userId,
      eventType: 'ROLE_SELECTED',
      description: `Selected target role: ${role.title}`
    });

    res.json({ profile, analysis });
  } catch (err) {
    next(err);
  }
});

export default router;
