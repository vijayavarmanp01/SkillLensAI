import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { authenticateToken, type AuthenticatedRequest } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { generatePersonalizedRoadmap } from '../services/aiRoadmapService.js';
import { recordUserProgressSnapshot } from '../services/progressService.js';
import { analyzeSkillGaps } from '../services/skillGapEngine.js';

const router = Router();
router.use(authenticateToken);

const GenerateRoadmapSchema = z.object({
  forceRegenerate: z.boolean().optional().default(false)
});

router.get('/current', async (req: AuthenticatedRequest, res, next) => {
  try {
    const userId = req.user!.userId;
    const profile = await prisma.profile.findUnique({ where: { userId } });

    if (!profile?.selectedRoleId) {
      res.json({ roadmap: null });
      return;
    }

    const roadmap = await prisma.learningRoadmap.findFirst({
      where: { userId, roleId: profile.selectedRoleId },
      orderBy: { createdAt: 'desc' },
      include: {
        role: { select: { id: true, slug: true, title: true } },
        items: { orderBy: { orderIndex: 'asc' } }
      }
    });

    res.json({ roadmap });
  } catch (err) {
    next(err);
  }
});

router.post('/generate', async (req: AuthenticatedRequest, res, next) => {
  try {
    const { forceRegenerate } = GenerateRoadmapSchema.parse(req.body ?? {});
    const userId = req.user!.userId;

    const profile = await prisma.profile.findUnique({
      where: { userId },
      include: {
        selectedRole: {
          include: { roleSkills: { orderBy: { weight: 'desc' } } }
        }
      }
    });

    if (!profile?.selectedRole) {
      throw new AppError('Select a target career role before generating a roadmap.', 400);
    }

    const userSkills = await prisma.userSkill.findMany({ where: { userId } });
    const analysis = analyzeSkillGaps(profile.selectedRole.roleSkills, userSkills);

    const gapSignature = analysis.items
      .map((i) => `${i.skillSlug}:${i.currentProficiency}/${i.requiredProficiency}`)
      .sort()
      .join('|');

    if (!forceRegenerate) {
      const existing = await prisma.learningRoadmap.findFirst({
        where: { userId, roleId: profile.selectedRole.id },
        orderBy: { createdAt: 'desc' },
        include: {
          role: { select: { id: true, slug: true, title: true } },
          items: { orderBy: { orderIndex: 'asc' } }
        }
      });

      const snapshot = existing?.gapSnapshot as { signature?: string } | null;
      if (existing && snapshot?.signature === gapSignature) {
        res.json({
          roadmap: existing,
          reusedCached: true,
          providerNotice:
            'Loaded your saved roadmap matching current skill gaps to avoid redundant AI calls.'
        });
        return;
      }
    }

    const careerInterests = Array.isArray(profile.careerInterests)
      ? (profile.careerInterests as string[])
      : [];

    const generated = await generatePersonalizedRoadmap({
      roleTitle: profile.selectedRole.title,
      careerInterests,
      analysis
    });

    const roadmap = await prisma.learningRoadmap.create({
      data: {
        userId,
        roleId: profile.selectedRole.id,
        title: generated.title,
        summary: generated.summary,
        generationMode: generated.generationMode,
        readinessAtGeneration: analysis.readinessScore,
        gapSnapshot: {
          signature: gapSignature,
          readinessScore: analysis.readinessScore,
          missingCount: analysis.missingSkillsCount,
          partialCount: analysis.partialSkillsCount
        },
        items: {
          create: generated.items.map((item, idx) => ({
            phaseNumber: item.phaseNumber,
            phaseTitle: item.phaseTitle,
            topic: item.topic,
            targetSkill: item.targetSkill,
            learningObjective: item.learningObjective,
            estimatedDuration: item.estimatedDuration,
            priority: item.priority,
            practicalExercises: item.practicalExercises,
            orderIndex: idx + 1
          }))
        }
      },
      include: {
        role: { select: { id: true, slug: true, title: true } },
        items: { orderBy: { orderIndex: 'asc' } }
      }
    });

    await recordUserProgressSnapshot({
      userId,
      eventType: 'ROADMAP_GENERATED',
      description: `Generated ${generated.generationMode === 'GEMINI_AI' ? 'Gemini AI' : 'rule-based'} roadmap for ${profile.selectedRole.title}`
    });

    res.status(201).json({
      roadmap,
      reusedCached: false,
      providerNotice: generated.providerNotice ?? null
    });
  } catch (err) {
    next(err);
  }
});

router.patch('/items/:itemId/toggle', async (req: AuthenticatedRequest, res, next) => {
  try {
    const userId = req.user!.userId;
    const itemId = String(req.params.itemId);
    const existing = await prisma.roadmapItem.findUnique({
      where: { id: itemId },
      include: {
        roadmap: {
          select: { userId: true, roleId: true }
        }
      }
    });

    if (!existing) {
      throw new AppError('Roadmap activity not found.', 404);
    }

    if (existing.roadmap.userId !== userId) {
      throw new AppError('You do not have permission to modify this roadmap item.', 403);
    }

    const nextCompleted = !existing.isCompleted;
    const item = await prisma.roadmapItem.update({
      where: { id: existing.id },
      data: {
        isCompleted: nextCompleted,
        completedAt: nextCompleted ? new Date() : null
      }
    });

    await recordUserProgressSnapshot({
      userId,
      eventType: 'ROADMAP_ITEM_COMPLETED',
      description: nextCompleted
        ? `Completed roadmap activity: ${item.topic}`
        : `Reopened roadmap activity: ${item.topic}`
    });

    res.json({ item });
  } catch (err) {
    next(err);
  }
});

export default router;
