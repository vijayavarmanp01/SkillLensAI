import { describe, expect, it } from 'vitest';
import type { RoleSkill, UserSkill } from '@prisma/client';
import { analyzeSkillGaps } from './skillGapEngine.js';
import { generatePersonalizedRoadmap } from './aiRoadmapService.js';

function makeRoleSkill(overrides: Partial<RoleSkill>): RoleSkill {
  const now = new Date();
  return {
    id: overrides.id ?? 'rs-1',
    roleId: overrides.roleId ?? 'role-1',
    skillName: overrides.skillName ?? 'TypeScript',
    skillSlug: overrides.skillSlug ?? 'typescript',
    category: overrides.category ?? 'Programming',
    requiredProficiency: overrides.requiredProficiency ?? 4,
    weight: overrides.weight ?? 20,
    priority: overrides.priority ?? 'HIGH',
    rationale: overrides.rationale ?? 'Core language skill.',
    createdAt: now,
    updatedAt: now
  };
}

function makeUserSkill(overrides: Partial<UserSkill>): UserSkill {
  const now = new Date();
  return {
    id: overrides.id ?? 'us-1',
    userId: overrides.userId ?? 'user-1',
    skillName: overrides.skillName ?? 'TypeScript',
    skillSlug: overrides.skillSlug ?? 'typescript',
    category: overrides.category ?? 'Programming',
    proficiency: overrides.proficiency ?? 2,
    source: overrides.source ?? 'SELF_REPORTED',
    verifiedAt: overrides.verifiedAt ?? null,
    notes: overrides.notes ?? null,
    createdAt: now,
    updatedAt: now
  };
}

describe('Skill Gap & Career Readiness Engine', () => {
  it('computes exact weighted readiness score using min(current/required, 1)*100', () => {
    const roleSkills = [
      makeRoleSkill({
        id: '1',
        skillName: 'DSA',
        skillSlug: 'dsa',
        requiredProficiency: 4,
        weight: 50,
        priority: 'CRITICAL'
      }),
      makeRoleSkill({
        id: '2',
        skillName: 'SQL',
        skillSlug: 'sql',
        requiredProficiency: 2,
        weight: 50,
        priority: 'HIGH'
      })
    ];

    const userSkills = [
      makeUserSkill({ skillName: 'DSA', skillSlug: 'dsa', proficiency: 2, source: 'VERIFIED' }),
      makeUserSkill({ skillName: 'SQL', skillSlug: 'sql', proficiency: 4, source: 'SELF_REPORTED' })
    ];

    const result = analyzeSkillGaps(roleSkills, userSkills);
    // DSA: min(2/4, 1) * 100 = 50% (weight 50)
    // SQL: min(4/2, 1) * 100 = 100% (weight 50)
    // Weighted Readiness = (50*50 + 100*50) / 100 = 75.0
    expect(result.readinessScore).toBe(75);
    expect(result.skillCoveragePercent).toBe(50);
    expect(result.metSkillsCount).toBe(1);
    expect(result.partialSkillsCount).toBe(1);
    expect(result.missingSkillsCount).toBe(0);
    expect(result.verifiedMatchedCount).toBe(1);
    expect(result.strengths.map((s) => s.skillSlug)).toEqual(['sql']);
    expect(result.missingSkills.map((s) => s.skillSlug)).toEqual(['dsa']);
  });

  it('uses zero completion when a required skill has no recorded proficiency', () => {
    const roleSkills = [
      makeRoleSkill({
        id: '1',
        skillName: 'React',
        skillSlug: 'react',
        requiredProficiency: 4,
        weight: 40,
        priority: 'CRITICAL'
      }),
      makeRoleSkill({
        id: '2',
        skillName: 'Node.js',
        skillSlug: 'nodejs',
        requiredProficiency: 4,
        weight: 60,
        priority: 'HIGH'
      })
    ];

    const result = analyzeSkillGaps(roleSkills, []);
    expect(result.readinessScore).toBe(0);
    expect(result.missingSkillsCount).toBe(2);
    expect(result.criticalGaps[0].gapSeverity).toBe('CRITICAL');
  });

  it('generates a deterministic rule-based roadmap when Gemini API key is absent', async () => {
    const roleSkills = [
      makeRoleSkill({
        id: '1',
        skillName: 'Data Structures & Algorithms',
        skillSlug: 'data-structures-algorithms',
        requiredProficiency: 4,
        weight: 25,
        priority: 'CRITICAL'
      })
    ];
    const analysis = analyzeSkillGaps(roleSkills, []);
    const roadmap = await generatePersonalizedRoadmap({
      roleTitle: 'Software Engineer',
      careerInterests: ['Backend Systems'],
      analysis
    });

    expect(roadmap.generationMode).toBe('RULE_BASED');
    expect(roadmap.items.length).toBeGreaterThanOrEqual(1);
    expect(roadmap.items[0].targetSkill).toBe('Data Structures & Algorithms');
  });
});
