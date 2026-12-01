import { z } from 'zod';
import type { DifficultyLevel, GenerationMode, SkillPriority } from '@prisma/client';
import { env } from '../config/env.js';
import type { SkillGapAnalysisResult } from './skillGapEngine.js';

const RoadmapItemSchema = z.object({
  phaseNumber: z.number().int().min(1).max(6),
  phaseTitle: z.string().min(3).max(120),
  topic: z.string().min(3).max(140),
  targetSkill: z.string().min(2).max(100),
  learningObjective: z.string().min(10).max(500),
  estimatedDuration: z.string().min(2).max(60),
  priority: z.enum(['CRITICAL', 'HIGH', 'MEDIUM', 'LOW']),
  practicalExercises: z.array(z.string().min(3).max(200)).min(2).max(5)
});

const RoadmapResponseSchema = z.object({
  title: z.string().min(5).max(160),
  summary: z.string().min(15).max(600),
  items: z.array(RoadmapItemSchema).min(3).max(12)
});

const ProjectItemSchema = z.object({
  title: z.string().min(4).max(140),
  description: z.string().min(15).max(500),
  skillsCovered: z.array(z.string().min(2).max(80)).min(1).max(6),
  difficulty: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']),
  estimatedDuration: z.string().min(2).max(60),
  mainFeatures: z.array(z.string().min(5).max(200)).min(2).max(5)
});

const ProjectsResponseSchema = z.object({
  projects: z.array(ProjectItemSchema).min(2).max(6)
});

export type GeneratedRoadmapPayload = z.infer<typeof RoadmapResponseSchema> & {
  generationMode: GenerationMode;
  providerNotice?: string;
};

export type GeneratedProjectsPayload = {
  projects: Array<{
    title: string;
    description: string;
    skillsCovered: string[];
    difficulty: DifficultyLevel;
    estimatedDuration: string;
    mainFeatures: string[];
  }>;
  generationMode: GenerationMode;
  providerNotice?: string;
};

async function callGeminiStructuredJson(prompt: string): Promise<unknown> {
  if (!env.geminiApiKey) {
    throw new Error('GEMINI_API_KEY is not configured');
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    env.geminiModel
  )}:generateContent?key=${encodeURIComponent(env.geminiApiKey)}`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(18000),
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.3,
        responseMimeType: 'application/json'
      }
    })
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(`Gemini API HTTP ${response.status}: ${errText.slice(0, 200)}`);
  }

  const data = (await response.json()) as {
    candidates?: Array<{
      content?: { parts?: Array<{ text?: string }> };
    }>;
  };

  const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) {
    throw new Error('Gemini API returned empty content');
  }

  return JSON.parse(rawText);
}

function buildRuleBasedRoadmap(params: {
  roleTitle: string;
  analysis: SkillGapAnalysisResult;
  providerNotice?: string;
}): GeneratedRoadmapPayload {
  const { roleTitle, analysis, providerNotice } = params;
  const gaps = analysis.criticalGaps;

  if (gaps.length === 0) {
    return {
      title: `${roleTitle} Mastery & Interview Consolidation Plan`,
      summary: `Rule-based mastery roadmap generated because all ${analysis.totalRequiredSkills} required skills meet target benchmarks (${analysis.readinessScore}% readiness). Focus on system depth, testing, and portfolio polish.`,
      generationMode: 'RULE_BASED',
      providerNotice,
      items: [
        {
          phaseNumber: 1,
          phaseTitle: 'Phase 1: Production Depth & Architecture',
          topic: 'End-to-End Capstone Architecture Review',
          targetSkill: analysis.strengths[0]?.skillName ?? roleTitle,
          learningObjective:
            'Benchmark performance, refactor bottlenecks, and document architectural trade-offs across your strongest skills.',
          estimatedDuration: '1 Week',
          priority: 'HIGH',
          practicalExercises: [
            'Write an architecture decision record (ADR) for your flagship project',
            'Add automated integration tests covering edge cases'
          ]
        },
        {
          phaseNumber: 2,
          phaseTitle: 'Phase 2: Assessment & Verification',
          topic: 'Timed Technical Scenarios & Code Reviews',
          targetSkill: analysis.strengths[1]?.skillName ?? roleTitle,
          learningObjective:
            'Validate practical fluency under timed problem-solving conditions and peer-review checklists.',
          estimatedDuration: '1 Week',
          priority: 'MEDIUM',
          practicalExercises: [
            'Complete two timed technical assessments in SkillLensAI',
            'Publish live demo with reproducible setup instructions'
          ]
        },
        {
          phaseNumber: 3,
          phaseTitle: 'Phase 3: Portfolio & Career Readiness',
          topic: 'Deployment & Technical Storytelling',
          targetSkill: roleTitle,
          learningObjective:
            'Package measurable project outcomes, latency/accuracy metrics, and clean repository documentation.',
          estimatedDuration: '1 Week',
          priority: 'LOW',
          practicalExercises: [
            'Record a 3-minute architecture walkthrough of your project',
            'Verify clean CI build and README setup guide'
          ]
        }
      ]
    };
  }

  const phaseTitleForPriority = (priority: SkillPriority, index: number): { num: number; title: string } => {
    if (priority === 'CRITICAL' || index < 2) {
      return { num: 1, title: 'Phase 1: Critical Core Foundations' };
    }
    if (priority === 'HIGH' || index < 4) {
      return { num: 2, title: 'Phase 2: Applied Role Competencies' };
    }
    return { num: 3, title: 'Phase 3: Integration & Portfolio Polish' };
  };

  const items = gaps.slice(0, 8).map((gap, index) => {
    const phase = phaseTitleForPriority(gap.priority, index);
    const durationWeeks = gap.gapPoints >= 3 ? '2 Weeks' : gap.gapPoints === 2 ? '10 Days' : '1 Week';

    return {
      phaseNumber: phase.num,
      phaseTitle: phase.title,
      topic:
        gap.currentProficiency === 0
          ? `${gap.skillName}: Core Foundations`
          : `${gap.skillName}: Level ${gap.currentProficiency} → ${gap.requiredProficiency} Mastery`,
      targetSkill: gap.skillName,
      learningObjective: `Close the ${gap.gapPoints}-level gap in ${gap.skillName} (currently ${gap.currentProficiency}/4 vs required ${gap.requiredProficiency}/4) to gain up to +${gap.potentialScoreGain}% role readiness. ${gap.rationale}`,
      estimatedDuration: durationWeeks,
      priority: gap.priority,
      practicalExercises: [
        `Study official ${gap.skillName} guide and complete 3 structured practice tasks`,
        `Build a focused mini-module demonstrating ${gap.skillName} at Level ${gap.requiredProficiency}`,
        `Pass the ${gap.skillName} skill verification assessment in SkillLensAI`
      ]
    };
  });

  return {
    title: `Personalized ${roleTitle} Skill-Gap Roadmap`,
    summary: `Deterministic roadmap targeting ${gaps.length} skill gap(s) from your current ${analysis.readinessScore}% readiness score, prioritized by role weight and gap severity.`,
    generationMode: 'RULE_BASED',
    providerNotice,
    items
  };
}

export async function generatePersonalizedRoadmap(params: {
  roleTitle: string;
  careerInterests: string[];
  analysis: SkillGapAnalysisResult;
}): Promise<GeneratedRoadmapPayload> {
  const { roleTitle, careerInterests, analysis } = params;

  if (!env.geminiApiKey) {
    return buildRuleBasedRoadmap({
      roleTitle,
      analysis,
      providerNotice:
        'GEMINI_API_KEY is not configured; generated deterministic rule-based roadmap from your skill gaps.'
    });
  }

  const gapSummary = analysis.items.map((item) => ({
    skill: item.skillName,
    currentProficiency: item.currentProficiency,
    requiredProficiency: item.requiredProficiency,
    weight: item.weight,
    priority: item.priority,
    gapSeverity: item.gapSeverity,
    potentialScoreGain: item.potentialScoreGain
  }));

  const prompt = [
    'You are an engineering career mentor generating a structured JSON learning roadmap.',
    `Target Role: ${roleTitle}`,
    `Current Readiness Score: ${analysis.readinessScore}%`,
    `User Career Interests: ${careerInterests.join(', ') || 'General software/tech'}`,
    `Validated Skill Gap Data (0-4 scale): ${JSON.stringify(gapSummary)}`,
    'Generate a practical, strictly prioritized learning roadmap addressing the missing and partial skills.',
    'Return ONLY valid JSON matching this exact shape:',
    JSON.stringify({
      title: 'string',
      summary: 'string',
      items: [
        {
          phaseNumber: 1,
          phaseTitle: 'Phase 1: ...',
          topic: 'string',
          targetSkill: 'exact skill name from gap data',
          learningObjective: 'concise actionable objective',
          estimatedDuration: 'e.g. 1 Week',
          priority: 'CRITICAL | HIGH | MEDIUM | LOW',
          practicalExercises: ['exercise 1', 'exercise 2']
        }
      ]
    })
  ].join('\n');

  try {
    const rawJson = await callGeminiStructuredJson(prompt);
    const parsed = RoadmapResponseSchema.parse(rawJson);
    return {
      ...parsed,
      generationMode: 'GEMINI_AI'
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gemini request failed';
    return buildRuleBasedRoadmap({
      roleTitle,
      analysis,
      providerNotice: `Gemini AI unavailable (${message}); used deterministic rule-based roadmap fallback.`
    });
  }
}

function buildRuleBasedProjects(params: {
  roleTitle: string;
  analysis: SkillGapAnalysisResult;
  providerNotice?: string;
}): GeneratedProjectsPayload {
  const { roleTitle, analysis, providerNotice } = params;
  const gaps = analysis.criticalGaps;
  const topMissing = gaps.slice(0, 3).map((g) => g.skillName);
  const secondaryMissing = gaps.slice(1, 4).map((g) => g.skillName);

  const projects: GeneratedProjectsPayload['projects'] = [
    {
      title: `${topMissing[0] ?? roleTitle} Core Competency Lab`,
      description: `Hands-on starter project directly targeting your highest-priority gap (${topMissing[0] ?? roleTitle}) with measurable verification milestones.`,
      skillsCovered: topMissing.length > 0 ? topMissing.slice(0, 2) : [roleTitle],
      difficulty: 'BEGINNER',
      estimatedDuration: '1–2 Weeks',
      mainFeatures: [
        `Clean modular implementation exercising ${topMissing[0] ?? roleTitle} fundamentals`,
        'Automated test suite validating boundary conditions',
        'Clear README documenting architecture and trade-offs'
      ]
    },
    {
      title: `${roleTitle} Gap-Closing Capstone`,
      description: `End-to-end portfolio application integrating ${(secondaryMissing.length ? secondaryMissing : [roleTitle]).join(', ')} to elevate readiness toward target benchmarks.`,
      skillsCovered:
        topMissing.length > 0 ? topMissing : analysis.items.slice(0, 3).map((i) => i.skillName),
      difficulty: 'INTERMEDIATE',
      estimatedDuration: '2–3 Weeks',
      mainFeatures: [
        'Persistent relational data model and REST API integration',
        'Role-aligned feature workflow solving a realistic domain problem',
        'Metrics dashboard and error-handling coverage'
      ]
    }
  ];

  return {
    projects,
    generationMode: 'RULE_BASED',
    providerNotice
  };
}

export async function generatePersonalizedProjects(params: {
  roleTitle: string;
  analysis: SkillGapAnalysisResult;
}): Promise<GeneratedProjectsPayload> {
  const { roleTitle, analysis } = params;

  if (!env.geminiApiKey) {
    return buildRuleBasedProjects({
      roleTitle,
      analysis,
      providerNotice:
        'GEMINI_API_KEY is not configured; generated rule-based gap-targeted project recommendations.'
    });
  }

  const missing = analysis.criticalGaps.map((g) => ({
    skill: g.skillName,
    current: g.currentProficiency,
    required: g.requiredProficiency,
    severity: g.gapSeverity
  }));

  const prompt = [
    'Generate 3 practical engineering project recommendations tailored to close the candidate skill gaps.',
    `Target Role: ${roleTitle}`,
    `Missing/Partial Skills: ${JSON.stringify(missing)}`,
    'Return ONLY valid JSON with key "projects" containing 3 items with fields: title, description, skillsCovered (string[]), difficulty ("BEGINNER"|"INTERMEDIATE"|"ADVANCED"), estimatedDuration, mainFeatures (string[]).'
  ].join('\n');

  try {
    const rawJson = await callGeminiStructuredJson(prompt);
    const parsed = ProjectsResponseSchema.parse(rawJson);
    return {
      projects: parsed.projects,
      generationMode: 'GEMINI_AI'
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gemini request failed';
    return buildRuleBasedProjects({
      roleTitle,
      analysis,
      providerNotice: `Gemini AI unavailable (${message}); used rule-based project recommendation fallback.`
    });
  }
}
