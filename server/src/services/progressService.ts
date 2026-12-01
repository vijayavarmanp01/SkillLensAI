import type { Prisma, ProgressEventType } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { analyzeSkillGaps } from './skillGapEngine.js';

export async function recordUserProgressSnapshot(params: {
  userId: string;
  eventType: ProgressEventType;
  description: string;
  metadata?: Prisma.InputJsonValue;
}): Promise<void> {
  const profile = await prisma.profile.findUnique({
    where: { userId: params.userId },
    include: {
      selectedRole: {
        include: { roleSkills: true }
      }
    }
  });

  const userSkills = await prisma.userSkill.findMany({
    where: { userId: params.userId }
  });

  const completedItemsCount = await prisma.roadmapItem.count({
    where: {
      isCompleted: true,
      roadmap: {
        userId: params.userId,
        ...(profile?.selectedRoleId ? { roleId: profile.selectedRoleId } : {})
      }
    }
  });

  const analysis = profile?.selectedRole
    ? analyzeSkillGaps(profile.selectedRole.roleSkills, userSkills)
    : null;

  await prisma.progressHistory.create({
    data: {
      userId: params.userId,
      roleId: profile?.selectedRoleId ?? null,
      eventType: params.eventType,
      description: params.description,
      readinessScore: analysis ? analysis.readinessScore : 0,
      skillCoverage: analysis ? analysis.skillCoveragePercent : 0,
      completedItemsCount,
      metadata: params.metadata
    }
  });
}
