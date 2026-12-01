import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { TrendingUp } from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import { apiRequest } from '@/lib/api';
import type { ProgressEntry } from '@/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export function ProgressPage() {
  const [history, setHistory] = useState<ProgressEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<{ history: ProgressEntry[] }>('/api/progress/history')
      .then((res) => setHistory(res.history))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="h-56 animate-pulse rounded-xl bg-slate-200" />;
  }

  const chartData = history.map((entry, idx) => ({
    step: `#${idx + 1}`,
    time: new Date(entry.recordedAt).toLocaleDateString(),
    Readiness: entry.readinessScore,
    Coverage: entry.skillCoverage
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Progress Tracking
          </h1>
          <p className="text-sm text-slate-600">
            Historical readiness snapshots recorded in MySQL after skill updates,
            quizzes, and roadmap completions.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link to="/app/skills">Update Proficiency</Link>
          </Button>
          <Button asChild>
            <Link to="/app/roadmap">Complete Activities</Link>
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-violet-600" />
            Readiness & Skill Coverage Over Time
          </CardTitle>
          <CardDescription>
            Every milestone recalculates your weighted career readiness score.
          </CardDescription>
        </CardHeader>
        <CardContent className="h-72">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="step" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Area
                  type="monotone"
                  dataKey="Readiness"
                  stroke="#6d28d9"
                  fill="#6d28d9"
                  fillOpacity={0.18}
                  strokeWidth={2}
                  isAnimationActive={false}
                />
                <Area
                  type="monotone"
                  dataKey="Coverage"
                  stroke="#2563eb"
                  fill="#2563eb"
                  fillOpacity={0.12}
                  strokeWidth={2}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-slate-500">
              No progress snapshots yet. Update a skill proficiency to log your first
              data point.
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Activity Timeline ({history.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {history.length === 0 ? (
            <p className="text-sm text-slate-500">No history entries recorded yet.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {[...history].reverse().map((entry) => (
                <div
                  key={entry.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 py-3 text-xs"
                >
                  <div>
                    <div className="font-semibold text-slate-900">
                      {entry.description}
                    </div>
                    <div className="text-slate-500 mt-0.5">
                      {new Date(entry.recordedAt).toLocaleString()}
                      {entry.role ? ` · ${entry.role.title}` : ''}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="default">Readiness {entry.readinessScore}%</Badge>
                    <Badge variant="blue">Coverage {entry.skillCoverage}%</Badge>
                    <Badge variant="neutral">
                      Roadmap Done: {entry.completedItemsCount}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
