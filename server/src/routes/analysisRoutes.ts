import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { authenticateToken, type AuthenticatedRequest } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { analyzeSkillGaps } from '../services/skillGapEngine.js';

const router = Router();
router.use(authenticateToken);

async function loadUserContext(userId: string) {
  const [profile, userSkills] = await Promise.all([
    prisma.profile.findUnique({
      where: { userId },
      include: {
        selectedRole: {
          include: {
            roleSkills: { orderBy: { weight: 'desc' } }
          }
        }
      }
    }),
    prisma.userSkill.findMany({ where: { userId } })
  ]);

  if (!profile) {
    throw new AppError('User profile not found.', 404);
  }

  return { profile, userSkills };
}

router.get('/readiness', async (req: AuthenticatedRequest, res, next) => {
  try {
    const { profile, userSkills } = await loadUserContext(req.user!.userId);
    if (!profile.selectedRole) {
      res.json({
        selectedRole: null,
        analysis: analyzeSkillGaps([], userSkills)
      });
      return;
    }

    const analysis = analyzeSkillGaps(profile.selectedRole.roleSkills, userSkills);
    res.json({
      selectedRole: {
        id: profile.selectedRole.id,
        slug: profile.selectedRole.slug,
        title: profile.selectedRole.title
      },
      analysis
    });
  } catch (err) {
    next(err);
  }
});

router.get('/skill-gaps', async (req: AuthenticatedRequest, res, next) => {
  try {
    const { profile, userSkills } = await loadUserContext(req.user!.userId);
    if (!profile.selectedRole) {
      throw new AppError('Please select a target career role first.', 400);
    }

    const analysis = analyzeSkillGaps(profile.selectedRole.roleSkills, userSkills);
    res.json({
      role: {
        id: profile.selectedRole.id,
        slug: profile.selectedRole.slug,
        title: profile.selectedRole.title,
        subtitle: profile.selectedRole.subtitle
      },
      analysis
    });
  } catch (err) {
    next(err);
  }
});

router.get('/dashboard', async (req: AuthenticatedRequest, res, next) => {
  try {
    const userId = req.user!.userId;
    const { profile, userSkills } = await loadUserContext(userId);
    const role = profile.selectedRole;

    const analysis = role
      ? analyzeSkillGaps(role.roleSkills, userSkills)
      : analyzeSkillGaps([], userSkills);

    const [activeRoadmap, recentProgress] = await Promise.all([
      role
        ? prisma.learningRoadmap.findFirst({
            where: { userId, roleId: role.id },
            orderBy: { createdAt: 'desc' },
            include: {
              items: { orderBy: { orderIndex: 'asc' } }
            }
          })
        : Promise.resolve(null),
      prisma.progressHistory.findMany({
        where: { userId },
        orderBy: { recordedAt: 'desc' },
        take: 10
      })
    ]);

    const roadmapTotal = activeRoadmap?.items.length ?? 0;
    const roadmapCompleted =
      activeRoadmap?.items.filter((item) => item.isCompleted).length ?? 0;
    const roadmapProgressPercent =
      roadmapTotal > 0 ? Math.round((roadmapCompleted / roadmapTotal) * 100) : 0;

    const nextRoadmapItem =
      activeRoadmap?.items.find((item) => !item.isCompleted) ?? null;

    const recommendedNextAction = nextRoadmapItem
      ? {
          type: 'ROADMAP_ACTIVITY' as const,
          title: nextRoadmapItem.topic,
          subtitle: `${nextRoadmapItem.phaseTitle} · ${nextRoadmapItem.estimatedDuration}`,
          targetSkill: nextRoadmapItem.targetSkill,
          priority: nextRoadmapItem.priority
        }
      : analysis.recommendedNextActions[0]
        ? {
            type: 'SKILL_GAP' as const,
            title: analysis.recommendedNextActions[0].actionTitle,
            subtitle: `Potential +${analysis.recommendedNextActions[0].potentialScoreGain}% readiness`,
            targetSkill: analysis.recommendedNextActions[0].skillName,
            priority: analysis.recommendedNextActions[0].priority
          }
        : null;

    res.json({
      profile: {
        fullName: profile.fullName,
        education: profile.education,
        graduationYear: profile.graduationYear,
        onboardingCompleted: profile.onboardingCompleted
      },
      selectedRole: role
        ? {
            id: role.id,
            slug: role.slug,
            title: role.title,
            subtitle: role.subtitle,
            category: role.category,
            estimatedTimeline: role.estimatedTimeline
          }
        : null,
      analysis,
      roadmapSummary: activeRoadmap
        ? {
            id: activeRoadmap.id,
            title: activeRoadmap.title,
            generationMode: activeRoadmap.generationMode,
            totalItems: roadmapTotal,
            completedItems: roadmapCompleted,
            progressPercent: roadmapProgressPercent
          }
        : null,
      recommendedNextAction,
      recentProgress,
      userSkillsCount: userSkills.length,
      verifiedSkillsCount: userSkills.filter((s) => s.source === 'VERIFIED').length
    });
  } catch (err) {
    next(err);
  }
});

export default router;
