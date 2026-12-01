import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Info,
  ShieldCheck,
  TrendingUp
} from 'lucide-react';
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip
} from 'recharts';
import { ReadinessGauge } from '@/components/ReadinessGauge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PROFICIENCY_LABELS } from '@/lib/utils';
import { apiRequest } from '@/lib/api';
import type { SkillGapAnalysis } from '@/types';

export function SkillGapAnalysisPage() {
  const [roleTitle, setRoleTitle] = useState('');
  const [analysis, setAnalysis] = useState<SkillGapAnalysis | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiRequest<{ role: { title: string }; analysis: SkillGapAnalysis }>(
      '/api/analysis/skill-gaps'
    )
      .then((res) => {
        setRoleTitle(res.role.title);
        setAnalysis(res.analysis);
      })
      .catch((err) =>
        setError(err instanceof Error ? err.message : 'Unable to run skill gap analysis.')
      )
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="h-64 animate-pulse rounded-xl bg-slate-200" />;
  }

  if (error || !analysis) {
    return (
      <Card>
        <CardContent className="py-8 text-center space-y-3">
          <p className="text-sm text-slate-700">{error || 'Select a target role first.'}</p>
          <Button asChild>
            <Link to="/app/roles">Choose Career Role</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  const radarData = analysis.items.map((item) => ({
    skill: item.skillName.length > 14 ? `${item.skillName.slice(0, 13)}…` : item.skillName,
    Current: item.currentProficiency,
    Required: item.requiredProficiency
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Skill Gap Analysis — {roleTitle}
          </h1>
          <p className="text-sm text-slate-600">
            Deterministic comparison of your current proficiency against weighted role
            requirements.
          </p>
        </div>
        <Button asChild>
          <Link to="/app/roadmap">Generate Gap Roadmap</Link>
        </Button>
      </div>

      {/* Top Readiness + Radar */}
      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Weighted Readiness Formula</CardTitle>
            <CardDescription>
              Transparent deterministic scoring backed by MySQL skill data.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-5">
              <ReadinessGauge score={analysis.readinessScore} size={132} />
              <div className="space-y-1.5 text-xs text-slate-600">
                <div>
                  Met Benchmarks:{' '}
                  <strong className="text-emerald-700">{analysis.metSkillsCount}</strong>
                </div>
                <div>
                  Partial Progress:{' '}
                  <strong className="text-amber-700">{analysis.partialSkillsCount}</strong>
                </div>
                <div>
                  Missing Skills:{' '}
                  <strong className="text-red-600">{analysis.missingSkillsCount}</strong>
                </div>
                <div>
                  Total Weight: <strong>{analysis.totalWeight}</strong>
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs space-y-1">
              <div className="flex items-center gap-1.5 font-semibold text-slate-800">
                <Info className="h-3.5 w-3.5 text-blue-600" />
                Formula
              </div>
              <p className="font-mono text-[11px] text-slate-700">
                {analysis.formulaDescription}
              </p>
              <p className="text-[11px] text-slate-500">{analysis.disclaimer}</p>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Competency Radar vs. Target Role</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="#cbd5e1" />
                <PolarAngleAxis dataKey="skill" tick={{ fontSize: 11, fill: '#334155' }} />
                <PolarRadiusAxis angle={30} domain={[0, 4]} tickCount={5} />
                <Radar
                  name="Required"
                  dataKey="Required"
                  stroke="#2563eb"
                  fill="#2563eb"
                  fillOpacity={0.14}
                  isAnimationActive={false}
                />
                <Radar
                  name="Current"
                  dataKey="Current"
                  stroke="#6d28d9"
                  fill="#6d28d9"
                  fillOpacity={0.32}
                  isAnimationActive={false}
                />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Skill Gap Matrix */}
      <Card>
        <CardHeader>
          <CardTitle>Detailed Skill Comparison Matrix</CardTitle>
          <CardDescription>
            Each row shows current vs. required proficiency, importance weight, gap
            severity, and readiness impact.
          </CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
              <tr>
                <th className="px-3 py-2.5 font-semibold">Skill</th>
                <th className="px-3 py-2.5 font-semibold">Current</th>
                <th className="px-3 py-2.5 font-semibold">Required</th>
                <th className="px-3 py-2.5 font-semibold">Completion</th>
                <th className="px-3 py-2.5 font-semibold">Importance</th>
                <th className="px-3 py-2.5 font-semibold">Gap Severity</th>
                <th className="px-3 py-2.5 font-semibold">Source</th>
                <th className="px-3 py-2.5 font-semibold">Potential Gain</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {analysis.items.map((item) => (
                <tr key={item.roleSkillId}>
                  <td className="px-3 py-3 font-medium text-slate-900">
                    <div>{item.skillName}</div>
                    <div className="text-[11px] text-slate-500">{item.category}</div>
                  </td>
                  <td className="px-3 py-3 text-slate-700">
                    Lv {item.currentProficiency} ({PROFICIENCY_LABELS[item.currentProficiency]})
                  </td>
                  <td className="px-3 py-3 text-slate-700">
                    Lv {item.requiredProficiency} ({PROFICIENCY_LABELS[item.requiredProficiency]})
                  </td>
                  <td className="px-3 py-3 font-semibold text-slate-900">
                    {item.completionPercentage}%
                  </td>
                  <td className="px-3 py-3 text-slate-700">
                    Wt {item.weight} ({item.importanceShare}%)
                  </td>
                  <td className="px-3 py-3">
                    <Badge
                      variant={
                        item.gapSeverity === 'NONE'
                          ? 'success'
                          : item.gapSeverity === 'CRITICAL'
                            ? 'danger'
                            : item.gapSeverity === 'HIGH'
                              ? 'warning'
                              : 'neutral'
                      }
                    >
                      {item.gapSeverity}
                    </Badge>
                  </td>
                  <td className="px-3 py-3">
                    {item.source === 'VERIFIED' ? (
                      <Badge variant="success">
                        <ShieldCheck className="h-3 w-3" />
                        Verified
                      </Badge>
                    ) : item.source === 'SELF_REPORTED' ? (
                      <Badge variant="warning">Self-Reported</Badge>
                    ) : (
                      <Badge variant="neutral">Unassessed</Badge>
                    )}
                  </td>
                  <td className="px-3 py-3 font-semibold text-violet-700">
                    {item.potentialScoreGain > 0 ? `+${item.potentialScoreGain}%` : 'Met'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* Strengths, Missing Skills, Recommended Actions */}
      <div className="grid gap-5 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              Strengths
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {analysis.strengths.length > 0 ? (
              analysis.strengths.map((s) => (
                <div key={s.skillSlug} className="rounded-lg bg-emerald-50/70 p-2.5 text-xs">
                  <div className="font-semibold text-slate-900">{s.skillName}</div>
                  <div className="text-slate-600">
                    Level {s.currentProficiency}/{s.requiredProficiency} · Weight {s.weight}
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-500">
                No required skills fully met yet.
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm">
              <AlertCircle className="h-4 w-4 text-red-600" />
              Missing & Below-Target Skills
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {analysis.missingSkills.length > 0 ? (
              analysis.missingSkills.map((m) => (
                <div key={m.skillSlug} className="rounded-lg border border-slate-200 p-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-900">{m.skillName}</span>
                    <Badge variant="danger">+{m.potentialScoreGain}%</Badge>
                  </div>
                  <div className="text-slate-500 mt-0.5">
                    Current Lv {m.currentProficiency} → Target Lv {m.requiredProficiency}
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-emerald-700">Zero missing skills!</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm">
              <TrendingUp className="h-4 w-4 text-blue-600" />
              Recommended Next Actions
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {analysis.recommendedNextActions.length > 0 ? (
              analysis.recommendedNextActions.map((act) => (
                <div key={act.skillSlug} className="rounded-lg bg-blue-50/60 p-2.5 text-xs">
                  <div className="font-semibold text-slate-900">{act.actionTitle}</div>
                  <p className="text-slate-600 mt-0.5">{act.reason}</p>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-500">
                Continue maintaining verified proficiency and capstone builds.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
