import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { authenticateToken, type AuthenticatedRequest } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { generatePersonalizedProjects } from '../services/aiRoadmapService.js';
import { analyzeSkillGaps } from '../services/skillGapEngine.js';

const router = Router();
router.use(authenticateToken);

router.get('/projects', async (req: AuthenticatedRequest, res, next) => {
  try {
    const userId = req.user!.userId;
    const profile = await prisma.profile.findUnique({
      where: { userId },
      include: {
        selectedRole: { include: { roleSkills: true } }
      }
    });

    if (!profile?.selectedRole) {
      res.json({ projects: [], missingSkillNames: [] });
      return;
    }

    const userSkills = await prisma.userSkill.findMany({ where: { userId } });
    const analysis = analyzeSkillGaps(profile.selectedRole.roleSkills, userSkills);
    const gapNames = new Set(
      analysis.missingSkills.map((g) => g.skillName.toLowerCase())
    );

    const rows = await prisma.projectRecommendation.findMany({
      where: {
        roleId: profile.selectedRole.id,
        OR: [{ userId: null }, { userId }]
      },
      orderBy: { createdAt: 'desc' }
    });

    const projects = rows
      .map((proj) => {
        const covered = Array.isArray(proj.skillsCovered)
          ? (proj.skillsCovered as string[])
          : [];
        const matchedGapCount = covered.filter((s) =>
          gapNames.has(s.toLowerCase())
        ).length;

        return {
          ...proj,
          skillsCovered: covered,
          mainFeatures: Array.isArray(proj.mainFeatures)
            ? (proj.mainFeatures as string[])
            : [],
          matchedGapCount
        };
      })
      .sort((a, b) => b.matchedGapCount - a.matchedGapCount);

    res.json({
      projects,
      missingSkillNames: analysis.missingSkills.map((g) => g.skillName)
    });
  } catch (err) {
    next(err);
  }
});

const GenerateProjectsSchema = z.object({
  forceRegenerate: z.boolean().optional().default(false)
});

router.post('/projects/generate', async (req: AuthenticatedRequest, res, next) => {
  try {
    const { forceRegenerate } = GenerateProjectsSchema.parse(req.body ?? {});
    const userId = req.user!.userId;

    const profile = await prisma.profile.findUnique({
      where: { userId },
      include: {
        selectedRole: { include: { roleSkills: true } }
      }
    });

    if (!profile?.selectedRole) {
      throw new AppError('Select a target career role first.', 400);
    }

    if (!forceRegenerate) {
      const existingCustom = await prisma.projectRecommendation.findMany({
        where: { userId, roleId: profile.selectedRole.id }
      });
      if (existingCustom.length > 0) {
        res.json({
          projects: existingCustom,
          reusedCached: true,
          providerNotice: 'Loaded your saved personalized project recommendations.'
        });
        return;
      }
    }

    const userSkills = await prisma.userSkill.findMany({ where: { userId } });
    const analysis = analyzeSkillGaps(profile.selectedRole.roleSkills, userSkills);

    const generated = await generatePersonalizedProjects({
      roleTitle: profile.selectedRole.title,
      analysis
    });

    await prisma.projectRecommendation.deleteMany({
      where: { userId, roleId: profile.selectedRole.id }
    });

    const created = await Promise.all(
      generated.projects.map((p) =>
        prisma.projectRecommendation.create({
          data: {
            userId,
            roleId: profile.selectedRole!.id,
            title: p.title,
            description: p.description,
            skillsCovered: p.skillsCovered,
            difficulty: p.difficulty,
            estimatedDuration: p.estimatedDuration,
            mainFeatures: p.mainFeatures,
            source: generated.generationMode
          }
        })
      )
    );

    res.status(201).json({
      projects: created,
      reusedCached: false,
      providerNotice: generated.providerNotice ?? null
    });
  } catch (err) {
    next(err);
  }
});

router.get('/resources', async (req: AuthenticatedRequest, res, next) => {
  try {
    const userId = req.user!.userId;
    const profile = await prisma.profile.findUnique({
      where: { userId },
      include: { selectedRole: { include: { roleSkills: true } } }
    });

    const userSkills = await prisma.userSkill.findMany({ where: { userId } });
    const analysis = profile?.selectedRole
      ? analyzeSkillGaps(profile.selectedRole.roleSkills, userSkills)
      : null;

    const gapSlugs = new Set(
      analysis?.missingSkills.map((g) => g.skillSlug) ?? []
    );

    const resources = await prisma.learningResource.findMany({
      where: profile?.selectedRoleId
        ? { OR: [{ roleId: profile.selectedRoleId }, { roleId: null }] }
        : undefined,
      include: {
        role: { select: { title: true, slug: true } }
      },
      orderBy: [{ difficulty: 'asc' }, { title: 'asc' }]
    });

    const enriched = resources
      .map((r) => ({
        ...r,
        addressesSkillGap: gapSlugs.has(r.skillSlug)
      }))
      .sort((a, b) => Number(b.addressesSkillGap) - Number(a.addressesSkillGap));

    res.json({ resources: enriched });
  } catch (err) {
    next(err);
  }
});

export default router;
