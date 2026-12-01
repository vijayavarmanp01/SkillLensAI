import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Info,
  Map,
  ShieldCheck,
  Sparkles,
  Target
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import { ReadinessGauge } from '@/components/ReadinessGauge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { apiRequest } from '@/lib/api';
import type { DashboardPayload } from '@/types';

export function DashboardPage() {
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiRequest<DashboardPayload>('/api/analysis/dashboard')
      .then(setData)
      .catch((err) =>
        setError(err instanceof Error ? err.message : 'Failed to load dashboard.')
      )
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-56 animate-pulse rounded-lg bg-slate-200" />
        <div className="grid gap-4 md:grid-cols-3">
          <div className="h-44 animate-pulse rounded-xl bg-slate-200" />
          <div className="h-44 animate-pulse rounded-xl bg-slate-200" />
          <div className="h-44 animate-pulse rounded-xl bg-slate-200" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
        {error || 'Dashboard unavailable.'}
      </div>
    );
  }

  const { analysis, selectedRole, roadmapSummary, recommendedNextAction, recentProgress } =
    data;

  const chartData = analysis.items.map((item) => ({
    skill: item.skillName.length > 16 ? `${item.skillName.slice(0, 15)}…` : item.skillName,
    Current: item.currentProficiency,
    Required: item.requiredProficiency
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Welcome back, {data.profile.fullName}
          </h1>
          <p className="text-sm text-slate-600">
            Real-time career readiness and skill gap telemetry from your MySQL workspace.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" asChild>
            <Link to="/app/skills">Update Skills</Link>
          </Button>
          <Button asChild>
            <Link to="/app/roadmap">
              <Map className="h-4 w-4" />
              Open Roadmap
            </Link>
          </Button>
        </div>
      </div>

      {!selectedRole && (
        <Card className="border-amber-200 bg-amber-50/70">
          <CardContent className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-4">
            <div className="text-sm text-amber-900">
              Select a target career role to compute your weighted readiness score and
              skill gaps.
            </div>
            <Button asChild>
              <Link to="/app/roles">Choose Career Role</Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Top KPI Row */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Readiness Score Card */}
        <Card className="lg:col-span-5">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle>Career Readiness Score</CardTitle>
              <Badge variant="default">Weighted Benchmark</Badge>
            </div>
            <CardDescription>
              {selectedRole ? `Target: ${selectedRole.title}` : 'No role selected'}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col sm:flex-row items-center gap-5">
              <ReadinessGauge score={analysis.readinessScore} />
              <div className="space-y-2 text-xs text-slate-600">
                <div className="flex items-center justify-between gap-4">
                  <span>Skill Coverage</span>
                  <span className="font-semibold text-slate-900">
                    {analysis.skillCoveragePercent}% ({analysis.metSkillsCount}/
                    {analysis.totalRequiredSkills} met)
                  </span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span>Verified Skills</span>
                  <span className="font-semibold text-emerald-700">
                    {data.verifiedSkillsCount} assessment-verified
                  </span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span>Critical / Missing Gaps</span>
                  <span className="font-semibold text-red-600">
                    {analysis.missingSkills.length} skill(s) below target
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600 space-y-1">
              <div className="flex items-center gap-1.5 font-semibold text-slate-800">
                <Info className="h-3.5 w-3.5 text-blue-600 shrink-0" />
                How this score is calculated
              </div>
              <p className="font-mono text-[11px] text-slate-700">
                {analysis.formulaDescription}
              </p>
              <p className="text-[11px] text-slate-500">{analysis.disclaimer}</p>
            </div>
          </CardContent>
        </Card>

        {/* Middle Stats & Recommended Action */}
        <div className="lg:col-span-7 grid gap-5 sm:grid-cols-2">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-sm">
                <Target className="h-4 w-4 text-blue-600" />
                Selected Career Role
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="text-lg font-bold text-slate-900">
                {selectedRole?.title || 'Not Selected'}
              </div>
              <p className="text-xs text-slate-600">
                {selectedRole?.subtitle || 'Pick one of the 4 supported engineering paths.'}
              </p>
              <div className="flex items-center justify-between pt-1">
                <span className="text-xs text-slate-500">
                  {selectedRole?.estimatedTimeline}
                </span>
                <Link
                  to="/app/roles"
                  className="text-xs font-semibold text-violet-600 hover:underline inline-flex items-center gap-1"
                >
                  Switch role <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-sm">
                <Map className="h-4 w-4 text-violet-600" />
                Learning Roadmap Progress
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {roadmapSummary ? (
                <>
                  <div className="flex items-baseline justify-between">
                    <span className="text-2xl font-bold text-slate-900">
                      {roadmapSummary.progressPercent}%
                    </span>
                    <span className="text-xs text-slate-500">
                      {roadmapSummary.completedItems} / {roadmapSummary.totalItems} completed
                    </span>
                  </div>
                  <Progress value={roadmapSummary.progressPercent} />
                  <div className="flex items-center justify-between text-xs">
                    <Badge variant="neutral">
                      {roadmapSummary.generationMode === 'GEMINI_AI'
                        ? 'Gemini AI'
                        : 'Rule-Based'}
                    </Badge>
                    <Link
                      to="/app/roadmap"
                      className="font-semibold text-violet-600 hover:underline"
                    >
                      Continue plan →
                    </Link>
                  </div>
                </>
              ) : (
                <div className="space-y-3">
                  <p className="text-xs text-slate-600">
                    No active roadmap saved for this role yet.
                  </p>
                  <Button size="sm" asChild>
                    <Link to="/app/roadmap">Generate Roadmap</Link>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="sm:col-span-2">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-sm">
                <Sparkles className="h-4 w-4 text-violet-600" />
                Recommended Next Action
              </CardTitle>
            </CardHeader>
            <CardContent>
              {recommendedNextAction ? (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge
                        variant={
                          recommendedNextAction.priority === 'CRITICAL'
                            ? 'danger'
                            : 'warning'
                        }
                      >
                        {recommendedNextAction.priority}
                      </Badge>
                      <span className="text-sm font-semibold text-slate-900">
                        {recommendedNextAction.title}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      {recommendedNextAction.subtitle}
                    </p>
                  </div>
                  <Button size="sm" variant="outline" asChild>
                    <Link
                      to={
                        recommendedNextAction.type === 'ROADMAP_ACTIVITY'
                          ? '/app/roadmap'
                          : '/app/skill-gaps'
                      }
                    >
                      Take Action
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </Button>
                </div>
              ) : (
                <p className="text-xs text-emerald-700 font-medium">
                  All required skills currently meet role target benchmarks. Explore
                  advanced capstone projects!
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Chart + Strengths & Gaps */}
      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Current vs. Required Skill Proficiency</CardTitle>
            <CardDescription>
              Live comparison across all {analysis.totalRequiredSkills} required role
              skills (0–4 scale).
            </CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 12, left: 10, bottom: 24 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis
                    dataKey="skill"
                    interval={0}
                    tick={{ fontSize: 10, fill: '#475569' }}
                    angle={-20}
                    textAnchor="end"
                    height={60}
                  />
                  <YAxis domain={[0, 4]} ticks={[0, 1, 2, 3, 4]} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="Current" fill="#6d28d9" radius={[4, 4, 0, 0]} isAnimationActive={false} />
                  <Bar dataKey="Required" fill="#2563eb" radius={[4, 4, 0, 0]} isAnimationActive={false} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-slate-500">
                Select a career role to view skill proficiency chart.
              </div>
            )}
          </CardContent>
        </Card>

        <div className="lg:col-span-5 space-y-5">
          {/* Strongest Skills */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-sm">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Strongest Skills
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {analysis.strengths.length > 0 ? (
                analysis.strengths.slice(0, 4).map((s) => (
                  <div
                    key={s.skillSlug}
                    className="flex items-center justify-between rounded-lg bg-emerald-50/70 px-3 py-2 text-xs"
                  >
                    <span className="font-medium text-slate-900">{s.skillName}</span>
                    <div className="flex items-center gap-2">
                      {s.source === 'VERIFIED' && (
                        <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" />
                      )}
                      <Badge variant="success">
                        Lv {s.currentProficiency}/{s.requiredProficiency}
                      </Badge>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-500">
                  No role skills have reached target proficiency yet. Update skills or
                  take an assessment.
                </p>
              )}
            </CardContent>
          </Card>

          {/* Critical Skill Gaps */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-sm">
                <AlertTriangle className="h-4 w-4 text-red-600" />
                Critical Skill Gaps
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {analysis.criticalGaps.length > 0 ? (
                analysis.criticalGaps.slice(0, 4).map((g) => (
                  <div
                    key={g.skillSlug}
                    className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-xs"
                  >
                    <div>
                      <div className="font-medium text-slate-900">{g.skillName}</div>
                      <div className="text-[11px] text-slate-500">
                        Lv {g.currentProficiency} / {g.requiredProficiency} · +
                        {g.potentialScoreGain}% impact
                      </div>
                    </div>
                    <Badge
                      variant={
                        g.gapSeverity === 'CRITICAL'
                          ? 'danger'
                          : g.gapSeverity === 'HIGH'
                            ? 'warning'
                            : 'neutral'
                      }
                    >
                      {g.gapSeverity}
                    </Badge>
                  </div>
                ))
              ) : (
                <p className="text-xs text-emerald-700">
                  No remaining skill gaps for this role.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Recent Progress */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Recent Progress Activity</CardTitle>
            <CardDescription>
              Logged automatically when you update skills, complete quizzes, or finish
              roadmap tasks.
            </CardDescription>
          </div>
          <Link
            to="/app/progress"
            className="text-xs font-semibold text-violet-600 hover:underline"
          >
            View full history →
          </Link>
        </CardHeader>
        <CardContent>
          {recentProgress.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {recentProgress.slice(0, 5).map((entry) => (
                <div
                  key={entry.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 py-2.5 text-xs"
                >
                  <div>
                    <span className="font-medium text-slate-900">
                      {entry.description}
                    </span>
                    <span className="ml-2 text-slate-400">
                      {new Date(entry.recordedAt).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="default">Readiness {entry.readinessScore}%</Badge>
                    <Badge variant="neutral">Coverage {entry.skillCoverage}%</Badge>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500">
              No progress events recorded yet. Update a skill or generate a roadmap to
              begin tracking.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
