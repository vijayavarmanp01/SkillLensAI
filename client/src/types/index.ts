export type SkillSource = 'SELF_REPORTED' | 'VERIFIED';
export type SkillPriority = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
export type GapSeverity = 'NONE' | 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';
export type DifficultyLevel = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
export type GenerationMode = 'GEMINI_AI' | 'RULE_BASED' | 'SEEDED';

export interface RoleSkill {
  id: string;
  roleId: string;
  skillName: string;
  skillSlug: string;
  category: string;
  requiredProficiency: number;
  weight: number;
  priority: SkillPriority;
  rationale: string;
}

export interface CareerRole {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  category: string;
  estimatedTimeline: string;
  roleSkills: RoleSkill[];
}

export interface ProfileProject {
  title: string;
  description?: string;
}

export interface UserProfile {
  id: string;
  userId: string;
  fullName: string;
  education: string;
  graduationYear: number | null;
  certifications: string[];
  projects: ProfileProject[];
  careerInterests: string[];
  onboardingCompleted: boolean;
  selectedRoleId: string | null;
  selectedRole: CareerRole | null;
}

export interface AuthUser {
  id: string;
  email: string;
  createdAt: string;
  profile: UserProfile | null;
}

export interface UserSkill {
  id: string;
  userId: string;
  skillName: string;
  skillSlug: string;
  category: string;
  proficiency: number;
  source: SkillSource;
  verifiedAt: string | null;
  notes: string | null;
  updatedAt: string;
}

export interface AssessmentRecord {
  id: string;
  skillName: string;
  skillSlug: string;
  scorePercent: number;
  correctCount: number;
  totalQuestions: number;
  awardedProficiency: number;
  passed: boolean;
  completedAt: string;
}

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

export interface SkillGapAnalysis {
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

export interface RoadmapItem {
  id: string;
  roadmapId: string;
  phaseNumber: number;
  phaseTitle: string;
  topic: string;
  targetSkill: string;
  learningObjective: string;
  estimatedDuration: string;
  priority: SkillPriority;
  practicalExercises: string[];
  isCompleted: boolean;
  completedAt: string | null;
  orderIndex: number;
}

export interface LearningRoadmap {
  id: string;
  userId: string;
  roleId: string;
  title: string;
  summary: string;
  generationMode: GenerationMode;
  readinessAtGeneration: number;
  createdAt: string;
  role?: { id: string; slug: string; title: string };
  items: RoadmapItem[];
}

export interface ProjectRecommendation {
  id: string;
  userId: string | null;
  roleId: string;
  title: string;
  description: string;
  skillsCovered: string[];
  difficulty: DifficultyLevel;
  estimatedDuration: string;
  mainFeatures: string[];
  source: GenerationMode;
  matchedGapCount?: number;
}

export interface LearningResource {
  id: string;
  topic: string;
  skillSlug: string;
  title: string;
  platform: string;
  difficulty: DifficultyLevel;
  url: string;
  addressesSkillGap?: boolean;
  role?: { title: string; slug: string } | null;
}

export interface ProgressEntry {
  id: string;
  eventType: string;
  description: string;
  readinessScore: number;
  skillCoverage: number;
  completedItemsCount: number;
  recordedAt: string;
  role?: { id: string; title: string; slug: string } | null;
}

export interface DashboardPayload {
  profile: {
    fullName: string;
    education: string;
    graduationYear: number | null;
    onboardingCompleted: boolean;
  };
  selectedRole: {
    id: string;
    slug: string;
    title: string;
    subtitle: string;
    category: string;
    estimatedTimeline: string;
  } | null;
  analysis: SkillGapAnalysis;
  roadmapSummary: {
    id: string;
    title: string;
    generationMode: GenerationMode;
    totalItems: number;
    completedItems: number;
    progressPercent: number;
  } | null;
  recommendedNextAction: {
    type: 'ROADMAP_ACTIVITY' | 'SKILL_GAP';
    title: string;
    subtitle: string;
    targetSkill: string;
    priority: SkillPriority;
  } | null;
  recentProgress: ProgressEntry[];
  userSkillsCount: number;
  verifiedSkillsCount: number;
}
