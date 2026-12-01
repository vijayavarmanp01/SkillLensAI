import type { RoleSkill, SkillPriority, SkillSource, UserSkill } from '@prisma/client';

/**
 * Career Readiness Score Formula (Deterministic Backend Calculation)
 * ------------------------------------------------------------------
 * For each required skill i in the selected career role:
 *   Skill Completion Percentage_i = min(Current Proficiency_i / Required Proficiency_i, 1) * 100
 *   (Uses 0 when the user has no recorded proficiency for required skill i.)
 *
 *   Readiness Score = Sum(Skill Completion Percentage_i * Skill Weight_i) / Sum(Skill Weight_i)
 *
 * Note: This metric measures alignment against defined role skill benchmarks
 * on a 0–4 proficiency scale and does NOT represent a hiring probability.
 */

export type GapSeverity = 'NONE' | 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';

export interface SkillGapItem {
  roleSkillId: string;
  skillName: string;
  skillSlug: string;
  category: string;
  currentProficiency: number;
  requiredProficiency: number;
  completionPercentage: number;
  weight: number;
  importanceShare: number;
  priority: SkillPriority;
  gapPoints: number;
  gapSeverity: GapSeverity;
  status: 'MET' | 'PARTIAL' | 'MISSING';
  source: SkillSource | 'NONE';
  potentialScoreGain: number;
  rationale: string;
}

export interface RecommendedAction {
  priority: SkillPriority;
  skillName: string;
  skillSlug: string;
  actionTitle: string;
  reason: string;
  potentialScoreGain: number;
}

export interface SkillGapAnalysisResult {
  readinessScore: number;
  skillCoveragePercent: number;
  totalRequiredSkills: number;
  metSkillsCount: number;
  partialSkillsCount: number;
  missingSkillsCount: number;
  verifiedMatchedCount: number;
  totalWeight: number;
  formulaDescription: string;
  disclaimer: string;
  items: SkillGapItem[];
  strengths: SkillGapItem[];
  missingSkills: SkillGapItem[];
  criticalGaps: SkillGapItem[];
  recommendedNextActions: RecommendedAction[];
}

export const PROFICIENCY_LABELS: Record<number, string> = {
  0: 'Not started',
  1: 'Beginner',
  2: 'Intermediate',
  3: 'Advanced',
  4: 'Proficient'
};

function findMatchingUserSkill(
  roleSkill: RoleSkill,
  userSkills: UserSkill[]
): UserSkill | undefined {
  const exact = userSkills.find((us) => us.skillSlug === roleSkill.skillSlug);
  if (exact) return exact;

  // Deterministic fallback match on meaningful tokens (e.g. "sql" -> "sql-relational-databases")
  const roleTokens = new Set(
    roleSkill.skillSlug.split('-').filter((token) => token.length >= 3)
  );
  return userSkills.find((us) => {
    if (us.skillSlug.length < 3) return false;
    if (roleSkill.skillSlug.includes(us.skillSlug)) return true;
    const userTokens = us.skillSlug.split('-').filter((t) => t.length >= 3);
    return userTokens.some((token) => roleTokens.has(token));
  });
}

function classifyGapSeverity(
  currentProficiency: number,
  requiredProficiency: number,
  priority: SkillPriority
): GapSeverity {
  const deficit = Math.max(0, requiredProficiency - currentProficiency);
  if (deficit === 0) return 'NONE';

  if (currentProficiency === 0 && (priority === 'CRITICAL' || priority === 'HIGH')) {
    return 'CRITICAL';
  }
  if (deficit >= 3) return 'CRITICAL';
  if (deficit === 2 && (priority === 'CRITICAL' || priority === 'HIGH')) return 'HIGH';
  if (deficit === 2) return 'MODERATE';
  if (priority === 'CRITICAL' || priority === 'HIGH') return 'HIGH';
  return 'LOW';
}

export function analyzeSkillGaps(
  roleSkills: RoleSkill[],
  userSkills: UserSkill[]
): SkillGapAnalysisResult {
  if (roleSkills.length === 0) {
    return {
      readinessScore: 0,
      skillCoveragePercent: 0,
      totalRequiredSkills: 0,
      metSkillsCount: 0,
      partialSkillsCount: 0,
      missingSkillsCount: 0,
      verifiedMatchedCount: 0,
      totalWeight: 0,
      formulaDescription:
        'Readiness Score = Sum(min(Current / Required, 1) × 100 × Weight) / Sum(Weight)',
      disclaimer:
        'Readiness Score reflects skill alignment against role requirements, not a hiring probability.',
      items: [],
      strengths: [],
      missingSkills: [],
      criticalGaps: [],
      recommendedNextActions: []
    };
  }

  const totalWeight = roleSkills.reduce((sum, s) => sum + Math.max(s.weight, 1), 0);

  let weightedCompletionSum = 0;
  let metSkillsCount = 0;
  let partialSkillsCount = 0;
  let missingSkillsCount = 0;
  let verifiedMatchedCount = 0;

  const items: SkillGapItem[] = roleSkills.map((roleSkill) => {
    const matched = findMatchingUserSkill(roleSkill, userSkills);
    const currentProficiency = matched ? Math.max(0, Math.min(4, matched.proficiency)) : 0;
    const requiredProficiency = Math.max(1, Math.min(4, roleSkill.requiredProficiency));
    const weight = Math.max(1, roleSkill.weight);

    // Skill completion percentage = min(Current Proficiency / Required Proficiency, 1) * 100
    const completionRatio =
      currentProficiency <= 0
        ? 0
        : Math.min(currentProficiency / requiredProficiency, 1);
    const completionPercentage = Number((completionRatio * 100).toFixed(1));

    weightedCompletionSum += completionPercentage * weight;

    const gapPoints = Math.max(0, requiredProficiency - currentProficiency);
    const status: SkillGapItem['status'] =
      gapPoints === 0 ? 'MET' : currentProficiency === 0 ? 'MISSING' : 'PARTIAL';

    if (status === 'MET') metSkillsCount += 1;
    else if (status === 'PARTIAL') partialSkillsCount += 1;
    else missingSkillsCount += 1;

    if (matched?.source === 'VERIFIED' && currentProficiency > 0) {
      verifiedMatchedCount += 1;
    }

    const maxContribution = (100 * weight) / totalWeight;
    const currentContribution = (completionPercentage * weight) / totalWeight;
    const potentialScoreGain = Number(
      Math.max(0, maxContribution - currentContribution).toFixed(1)
    );

    return {
      roleSkillId: roleSkill.id,
      skillName: roleSkill.skillName,
      skillSlug: roleSkill.skillSlug,
      category: roleSkill.category,
      currentProficiency,
      requiredProficiency,
      completionPercentage,
      weight,
      importanceShare: Number(((weight / totalWeight) * 100).toFixed(1)),
      priority: roleSkill.priority,
      gapPoints,
      gapSeverity: classifyGapSeverity(
        currentProficiency,
        requiredProficiency,
        roleSkill.priority
      ),
      status,
      source: matched ? matched.source : 'NONE',
      potentialScoreGain,
      rationale: roleSkill.rationale
    };
  });

  const readinessScore = Number((weightedCompletionSum / totalWeight).toFixed(1));
  const skillCoveragePercent = Number(
    ((metSkillsCount / roleSkills.length) * 100).toFixed(1)
  );

  const strengths = items
    .filter((item) => item.currentProficiency >= item.requiredProficiency)
    .sort((a, b) => b.weight - a.weight);

  const missingSkills = items
    .filter((item) => item.gapPoints > 0)
    .sort((a, b) => b.potentialScoreGain - a.potentialScoreGain);

  const severityOrder: Record<GapSeverity, number> = {
    CRITICAL: 4,
    HIGH: 3,
    MODERATE: 2,
    LOW: 1,
    NONE: 0
  };

  const criticalGaps = [...missingSkills].sort(
    (a, b) =>
      severityOrder[b.gapSeverity] - severityOrder[a.gapSeverity] ||
      b.potentialScoreGain - a.potentialScoreGain
  );

  const recommendedNextActions: RecommendedAction[] = criticalGaps
    .slice(0, 4)
    .map((gap) => ({
      priority: gap.priority,
      skillName: gap.skillName,
      skillSlug: gap.skillSlug,
      actionTitle:
        gap.currentProficiency === 0
          ? `Start ${gap.skillName} (Target Level ${gap.requiredProficiency})`
          : `Advance ${gap.skillName} from Level ${gap.currentProficiency} to ${gap.requiredProficiency}`,
      reason: gap.rationale,
      potentialScoreGain: gap.potentialScoreGain
    }));

  return {
    readinessScore,
    skillCoveragePercent,
    totalRequiredSkills: roleSkills.length,
    metSkillsCount,
    partialSkillsCount,
    missingSkillsCount,
    verifiedMatchedCount,
    totalWeight,
    formulaDescription:
      'Readiness Score = Sum(min(Current Proficiency / Required Proficiency, 1) × 100 × Skill Weight) / Sum(Skill Weights)',
    disclaimer:
      'Career Readiness Score measures alignment against target role benchmarks on a 0–4 scale. It is an educational progress metric, not a hiring probability.',
    items,
    strengths,
    missingSkills,
    criticalGaps,
    recommendedNextActions
  };
}
