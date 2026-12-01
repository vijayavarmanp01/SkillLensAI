import { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Clock,
  RefreshCw,
  Sparkles,
  Wrench
} from 'lucide-react';
import { apiRequest } from '@/lib/api';
import type { LearningRoadmap, RoadmapItem } from '@/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

export function RoadmapPage() {
  const [roadmap, setRoadmap] = useState<LearningRoadmap | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadCurrent = useCallback(async () => {
    const res = await apiRequest<{ roadmap: LearningRoadmap | null }>(
      '/api/roadmaps/current'
    );
    setRoadmap(res.roadmap);
  }, []);

  useEffect(() => {
    loadCurrent().finally(() => setLoading(false));
  }, [loadCurrent]);

  const handleGenerate = async (forceRegenerate = false) => {
    setGenerating(true);
    setError(null);
    setNotice(null);
    try {
      const res = await apiRequest<{
        roadmap: LearningRoadmap;
        providerNotice?: string | null;
      }>('/api/roadmaps/generate', {
        method: 'POST',
        body: JSON.stringify({ forceRegenerate })
      });
      setRoadmap(res.roadmap);
      if (res.providerNotice) {
        setNotice(res.providerNotice);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate roadmap.');
    } finally {
      setGenerating(false);
    }
  };

  const handleToggleItem = async (itemId: string) => {
    const res = await apiRequest<{ item: RoadmapItem }>(
      `/api/roadmaps/items/${itemId}/toggle`,
      { method: 'PATCH' }
    );
    setRoadmap((prev) =>
      prev
        ? {
            ...prev,
            items: prev.items.map((it) => (it.id === itemId ? res.item : it))
          }
        : prev
    );
  };

  if (loading) {
    return <div className="h-64 animate-pulse rounded-xl bg-slate-200" />;
  }

  const total = roadmap?.items.length ?? 0;
  const completed = roadmap?.items.filter((i) => i.isCompleted).length ?? 0;
  const progressPercent = total > 0 ? Math.round((completed / total) * 100) : 0;

  // Group items by phaseNumber
  const phases = new Map<number, { title: string; items: RoadmapItem[] }>();
  roadmap?.items.forEach((item) => {
    const group = phases.get(item.phaseNumber) ?? {
      title: item.phaseTitle,
      items: []
    };
    group.items.push(item);
    phases.set(item.phaseNumber, group);
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Personalized Learning Roadmap
          </h1>
          <p className="text-sm text-slate-600">
            Phased learning activities tailored to your actual skill gaps and saved in
            MySQL.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            onClick={() => handleGenerate(false)}
            disabled={generating}
          >
            <Sparkles className="h-4 w-4" />
            {generating
              ? 'Generating...'
              : roadmap
                ? 'Sync / Generate Roadmap'
                : 'Generate Roadmap'}
          </Button>
          {roadmap && (
            <Button
              variant="outline"
              onClick={() => handleGenerate(true)}
              disabled={generating}
            >
              <RefreshCw className="h-4 w-4" />
              Regenerate
            </Button>
          )}
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {notice && (
        <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-xs text-blue-800">
          {notice}
        </div>
      )}

      {!roadmap ? (
        <Card>
          <CardContent className="py-12 text-center space-y-4">
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              Generate a personalized learning roadmap from your current skill gaps.
              SkillLensAI uses Gemini AI when configured and automatically falls back
              to a deterministic rule-based generator when no AI key is present.
            </p>
            <Button onClick={() => handleGenerate(false)} disabled={generating}>
              <Sparkles className="h-4 w-4" />
              {generating ? 'Generating...' : 'Generate My Roadmap'}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <CardTitle className="text-lg">{roadmap.title}</CardTitle>
                  <CardDescription className="mt-1">{roadmap.summary}</CardDescription>
                </div>
                <Badge
                  variant={roadmap.generationMode === 'GEMINI_AI' ? 'default' : 'blue'}
                >
                  {roadmap.generationMode === 'GEMINI_AI' ? (
                    <>
                      <Sparkles className="h-3 w-3" />
                      Gemini AI Generated
                    </>
                  ) : (
                    <>
                      <Wrench className="h-3 w-3" />
                      Rule-Based Fallback Engine
                    </>
                  )}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex items-center justify-between text-xs font-medium text-slate-700">
                <span>
                  Completion Progress: {completed} of {total} activities done
                </span>
                <span>{progressPercent}%</span>
              </div>
              <Progress value={progressPercent} />
            </CardContent>
          </Card>

          <div className="space-y-6">
            {Array.from(phases.entries()).map(([phaseNum, phase]) => (
              <div key={phaseNum} className="space-y-3">
                <h2 className="text-base font-bold text-slate-900">{phase.title}</h2>
                <div className="space-y-3">
                  {phase.items.map((item) => (
                    <Card
                      key={item.id}
                      className={
                        item.isCompleted
                          ? 'border-emerald-200 bg-emerald-50/30'
                          : 'border-slate-200'
                      }
                    >
                      <CardContent className="p-4 flex flex-col sm:flex-row gap-4 justify-between">
                        <div className="flex items-start gap-3">
                          <button
                            type="button"
                            onClick={() => handleToggleItem(item.id)}
                            className="mt-0.5 text-violet-600 hover:text-violet-700 shrink-0"
                            aria-label={`Mark ${item.topic} as ${
                              item.isCompleted ? 'incomplete' : 'completed'
                            }`}
                          >
                            {item.isCompleted ? (
                              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                            ) : (
                              <Circle className="h-5 w-5 text-slate-400" />
                            )}
                          </button>

                          <div className="space-y-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`text-sm font-semibold ${
                                  item.isCompleted
                                    ? 'line-through text-slate-500'
                                    : 'text-slate-900'
                                }`}
                              >
                                {item.topic}
                              </span>
                              <Badge
                                variant={
                                  item.priority === 'CRITICAL'
                                    ? 'danger'
                                    : item.priority === 'HIGH'
                                      ? 'warning'
                                      : 'neutral'
                                }
                              >
                                {item.priority}
                              </Badge>
                              <Badge variant="blue">{item.targetSkill}</Badge>
                              <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                                <Clock className="h-3.5 w-3.5" />
                                {item.estimatedDuration}
                              </span>
                            </div>

                            <p className="text-xs text-slate-600 leading-relaxed">
                              {item.learningObjective}
                            </p>

                            <div className="space-y-1">
                              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                Practical Exercises
                              </div>
                              <ul className="list-disc pl-4 space-y-0.5 text-xs text-slate-700">
                                {(Array.isArray(item.practicalExercises)
                                  ? item.practicalExercises
                                  : []
                                ).map((ex, i) => (
                                  <li key={i}>{ex}</li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        </div>

                        <div className="shrink-0 flex sm:flex-col justify-end">
                          <Button
                            size="sm"
                            variant={item.isCompleted ? 'outline' : 'default'}
                            onClick={() => handleToggleItem(item.id)}
                          >
                            {item.isCompleted ? 'Completed' : 'Mark Complete'}
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
