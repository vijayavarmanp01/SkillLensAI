import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { toSkillSlug } from '../lib/slugify.js';
import { authenticateToken, type AuthenticatedRequest } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import {
  getAssessmentQuestions,
  gradeAssessment
} from '../services/assessmentBank.js';
import { recordUserProgressSnapshot } from '../services/progressService.js';

const router = Router();
router.use(authenticateToken);

const UpsertSkillSchema = z.object({
  skillName: z.string().trim().min(1, 'Skill name is required').max(100),
  skillSlug: z.string().trim().optional(),
  category: z.string().trim().max(80).default('Technical'),
  proficiency: z.number().int().min(0).max(4),
  notes: z.string().trim().max(400).optional()
});

const UpdateSkillSchema = z.object({
  proficiency: z.number().int().min(0).max(4),
  category: z.string().trim().max(80).optional(),
  notes: z.string().trim().max(400).nullable().optional()
});

const SubmitAssessmentSchema = z.object({
  skillSlug: z.string().trim().min(1),
  skillName: z.string().trim().min(1).max(100),
  category: z.string().trim().max(80).default('Technical'),
  selectedIndices: z.array(z.number().int().min(0).max(10)).min(1)
});

router.get('/', async (req: AuthenticatedRequest, res, next) => {
  try {
    const userId = req.user!.userId;
    const [skills, assessments] = await Promise.all([
      prisma.userSkill.findMany({
        where: { userId },
        orderBy: [{ source: 'desc' }, { proficiency: 'desc' }, { skillName: 'asc' }]
      }),
      prisma.assessment.findMany({
        where: { userId },
        orderBy: { completedAt: 'desc' },
        take: 20
      })
    ]);

    res.json({ skills, assessments });
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req: AuthenticatedRequest, res, next) => {
  try {
    const data = UpsertSkillSchema.parse(req.body);
    const userId = req.user!.userId;
    const slug = toSkillSlug(data.skillSlug || data.skillName);

    if (!slug) {
      throw new AppError('Invalid skill name.', 400);
    }

    const skill = await prisma.userSkill.upsert({
      where: {
        userId_skillSlug: {
          userId,
          skillSlug: slug
        }
      },
      update: {
        skillName: data.skillName,
        category: data.category,
        proficiency: data.proficiency,
        source: 'SELF_REPORTED',
        verifiedAt: null,
        notes: data.notes ?? null
      },
      create: {
        userId,
        skillName: data.skillName,
        skillSlug: slug,
        category: data.category,
        proficiency: data.proficiency,
        source: 'SELF_REPORTED',
        notes: data.notes ?? null
      }
    });

    await recordUserProgressSnapshot({
      userId,
      eventType: 'SKILL_UPDATED',
      description: `Set ${skill.skillName} proficiency to Level ${skill.proficiency} (Self-reported)`
    });

    res.status(201).json({ skill });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id', async (req: AuthenticatedRequest, res, next) => {
  try {
    const data = UpdateSkillSchema.parse(req.body);
    const userId = req.user!.userId;

    const existing = await prisma.userSkill.findUnique({
      where: { id: String(req.params.id) }
    });
    if (!existing) {
      throw new AppError('Skill record not found.', 404);
    }
    if (existing.userId !== userId) {
      throw new AppError('You do not have permission to modify this skill.', 403);
    }

    const skill = await prisma.userSkill.update({
      where: { id: existing.id },
      data: {
        proficiency: data.proficiency,
        ...(data.category ? { category: data.category } : {}),
        ...(data.notes !== undefined ? { notes: data.notes } : {}),
        source: 'SELF_REPORTED',
        verifiedAt: null
      }
    });

    await recordUserProgressSnapshot({
      userId,
      eventType: 'SKILL_UPDATED',
      description: `Updated ${skill.skillName} proficiency to Level ${skill.proficiency} (Self-reported)`
    });

    res.json({ skill });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req: AuthenticatedRequest, res, next) => {
  try {
    const userId = req.user!.userId;
    const existing = await prisma.userSkill.findUnique({
      where: { id: String(req.params.id) }
    });
    if (!existing) {
      throw new AppError('Skill record not found.', 404);
    }
    if (existing.userId !== userId) {
      throw new AppError('You do not have permission to delete this skill.', 403);
    }

    await prisma.userSkill.delete({ where: { id: existing.id } });

    await recordUserProgressSnapshot({
      userId,
      eventType: 'SKILL_UPDATED',
      description: `Removed skill: ${existing.skillName}`
    });

    res.json({ deletedId: existing.id });
  } catch (err) {
    next(err);
  }
});

router.get('/assessments/:skillSlug', async (req: AuthenticatedRequest, res, next) => {
  try {
    const skillSlug = toSkillSlug(String(req.params.skillSlug));
    const skillName =
      (typeof req.query.skillName === 'string' && req.query.skillName.trim()) ||
      skillSlug.replace(/-/g, ' ');

    const questions = getAssessmentQuestions(skillSlug, skillName).map((q) => ({
      id: q.id,
      prompt: q.prompt,
      options: q.options
    }));

    res.json({
      skillSlug,
      skillName,
      questions
    });
  } catch (err) {
    next(err);
  }
});

router.post('/assessments/submit', async (req: AuthenticatedRequest, res, next) => {
  try {
    const data = SubmitAssessmentSchema.parse(req.body);
    const userId = req.user!.userId;
    const skillSlug = toSkillSlug(data.skillSlug);

    const questions = getAssessmentQuestions(skillSlug, data.skillName);
    if (data.selectedIndices.length !== questions.length) {
      throw new AppError(
        `Please answer all ${questions.length} assessment questions.`,
        400
      );
    }

    const graded = gradeAssessment(questions, data.selectedIndices);
    const profile = await prisma.profile.findUnique({ where: { userId } });

    const assessment = await prisma.assessment.create({
      data: {
        userId,
        roleId: profile?.selectedRoleId ?? null,
        skillName: data.skillName,
        skillSlug,
        scorePercent: graded.scorePercent,
        correctCount: graded.correctCount,
        totalQuestions: graded.totalQuestions,
        awardedProficiency: graded.awardedProficiency,
        passed: graded.passed,
        answers: data.selectedIndices
      }
    });

    const verifiedAt = new Date();
    const skill = await prisma.userSkill.upsert({
      where: {
        userId_skillSlug: {
          userId,
          skillSlug
        }
      },
      update: {
        skillName: data.skillName,
        category: data.category,
        proficiency: graded.awardedProficiency,
        source: 'VERIFIED',
        verifiedAt
      },
      create: {
        userId,
        skillName: data.skillName,
        skillSlug,
        category: data.category,
        proficiency: graded.awardedProficiency,
        source: 'VERIFIED',
        verifiedAt
      }
    });

    await recordUserProgressSnapshot({
      userId,
      eventType: 'ASSESSMENT_COMPLETED',
      description: `Verified ${data.skillName} via assessment (${graded.scorePercent}% → Level ${graded.awardedProficiency})`
    });

    res.status(201).json({
      assessment,
      skill,
      review: graded.review
    });
  } catch (err) {
    next(err);
  }
});

export default router;
