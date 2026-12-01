import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { toSkillSlug } from '../lib/slugify.js';
import { authenticateToken, type AuthenticatedRequest } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { recordUserProgressSnapshot } from '../services/progressService.js';

const router = Router();
router.use(authenticateToken);

const ProjectEntrySchema = z.object({
  title: z.string().trim().min(1).max(120),
  description: z.string().trim().max(400).optional().default('')
});

const ProfileUpdateSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  education: z.string().trim().max(180).default(''),
  graduationYear: z.number().int().min(1990).max(2035).nullable().optional(),
  certifications: z.array(z.string().trim().min(1).max(140)).default([]),
  projects: z.array(ProjectEntrySchema).default([]),
  careerInterests: z.array(z.string().trim().min(1).max(100)).default([]),
  selectedRoleId: z.string().trim().nullable().optional(),
  onboardingCompleted: z.boolean().optional()
});

const OnboardingSchema = ProfileUpdateSchema.extend({
  selectedRoleId: z.string().trim().min(1, 'Please choose a target career role'),
  skills: z
    .array(
      z.object({
        skillName: z.string().trim().min(1).max(100),
        category: z.string().trim().max(80).default('Technical'),
        proficiency: z.number().int().min(0).max(4)
      })
    )
    .default([])
});

router.get('/', async (req: AuthenticatedRequest, res, next) => {
  try {
    const profile = await prisma.profile.findUnique({
      where: { userId: req.user!.userId },
      include: {
        selectedRole: {
          include: { roleSkills: true }
        }
      }
    });
    if (!profile) {
      throw new AppError('Profile not found.', 404);
    }
    res.json({ profile });
  } catch (err) {
    next(err);
  }
});

router.put('/', async (req: AuthenticatedRequest, res, next) => {
  try {
    const data = ProfileUpdateSchema.parse(req.body);
    const userId = req.user!.userId;

    if (data.selectedRoleId) {
      const roleExists = await prisma.careerRole.findUnique({
        where: { id: data.selectedRoleId }
      });
      if (!roleExists) {
        throw new AppError('Selected career role does not exist.', 404);
      }
    }

    const profile = await prisma.profile.update({
      where: { userId },
      data: {
        fullName: data.fullName,
        education: data.education,
        graduationYear: data.graduationYear ?? null,
        certifications: data.certifications,
        projects: data.projects,
        careerInterests: data.careerInterests,
        ...(data.selectedRoleId !== undefined
          ? { selectedRoleId: data.selectedRoleId }
          : {}),
        ...(data.onboardingCompleted !== undefined
          ? { onboardingCompleted: data.onboardingCompleted }
          : {})
      },
      include: {
        selectedRole: {
          include: { roleSkills: true }
        }
      }
    });

    await recordUserProgressSnapshot({
      userId,
      eventType: 'PROFILE_UPDATED',
      description: 'Updated profile details'
    });

    res.json({ profile });
  } catch (err) {
    next(err);
  }
});

router.post('/onboarding', async (req: AuthenticatedRequest, res, next) => {
  try {
    const data = OnboardingSchema.parse(req.body);
    const userId = req.user!.userId;

    const role = await prisma.careerRole.findUnique({
      where: { id: data.selectedRoleId }
    });
    if (!role) {
      throw new AppError('Selected career role does not exist.', 404);
    }

    const profile = await prisma.profile.update({
      where: { userId },
      data: {
        fullName: data.fullName,
        education: data.education,
        graduationYear: data.graduationYear ?? null,
        certifications: data.certifications,
        projects: data.projects,
        careerInterests: data.careerInterests,
        selectedRoleId: role.id,
        onboardingCompleted: true
      },
      include: {
        selectedRole: {
          include: { roleSkills: true }
        }
      }
    });

    for (const skill of data.skills) {
      const slug = toSkillSlug(skill.skillName);
      if (!slug) continue;
      await prisma.userSkill.upsert({
        where: {
          userId_skillSlug: {
            userId,
            skillSlug: slug
          }
        },
        update: {
          skillName: skill.skillName,
          category: skill.category,
          proficiency: skill.proficiency,
          source: 'SELF_REPORTED',
          verifiedAt: null
        },
        create: {
          userId,
          skillName: skill.skillName,
          skillSlug: slug,
          category: skill.category,
          proficiency: skill.proficiency,
          source: 'SELF_REPORTED'
        }
      });
    }

    await recordUserProgressSnapshot({
      userId,
      eventType: 'PROFILE_UPDATED',
      description: `Completed onboarding for ${role.title} with ${data.skills.length} initial skill(s)`
    });

    res.json({ profile });
  } catch (err) {
    next(err);
  }
});

export default router;
