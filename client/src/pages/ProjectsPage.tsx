import { useCallback, useEffect, useState } from 'react';
import { Clock, FolderGit2, RefreshCw, Sparkles } from 'lucide-react';
import { apiRequest } from '@/lib/api';
import type { DifficultyLevel, ProjectRecommendation } from '@/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export function ProjectsPage() {
  const [projects, setProjects] = useState<ProjectRecommendation[]>([]);
  const [missingSkills, setMissingSkills] = useState<string[]>([]);
  const [difficultyFilter, setDifficultyFilter] = useState<'ALL' | DifficultyLevel>('ALL');
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const loadProjects = useCallback(async () => {
    const res = await apiRequest<{
      projects: ProjectRecommendation[];
      missingSkillNames: string[];
    }>('/api/recommendations/projects');
    setProjects(res.projects);
    setMissingSkills(res.missingSkillNames);
  }, []);

  useEffect(() => {
    loadProjects().finally(() => setLoading(false));
  }, [loadProjects]);

  const handleGenerateCustom = async () => {
    setGenerating(true);
    setNotice(null);
    try {
      const res = await apiRequest<{ providerNotice?: string | null }>(
        '/api/recommendations/projects/generate',
        {
          method: 'POST',
          body: JSON.stringify({ forceRegenerate: true })
        }
      );
      if (res.providerNotice) setNotice(res.providerNotice);
      await loadProjects();
    } finally {
      setGenerating(false);
    }
  };

  if (loading) {
    return <div className="h-56 animate-pulse rounded-xl bg-slate-200" />;
  }

  const missingSet = new Set(missingSkills.map((s) => s.toLowerCase()));
  const filtered =
    difficultyFilter === 'ALL'
      ? projects
      : projects.filter((p) => p.difficulty === difficultyFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Project Recommendations
          </h1>
          <p className="text-sm text-slate-600">
            Practical build projects prioritized by how many of your missing skills
            they cover.
          </p>
        </div>
        <Button onClick={handleGenerateCustom} disabled={generating}>
          {generating ? (
            <>
              <RefreshCw className="h-4 w-4 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              Generate Gap-Targeted Projects
            </>
          )}
        </Button>
      </div>

      {notice && (
        <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-xs text-blue-800">
          {notice}
        </div>
      )}

      {/* Difficulty Filter */}
      <div className="flex flex-wrap items-center gap-2">
        {(['ALL', 'BEGINNER', 'INTERMEDIATE', 'ADVANCED'] as const).map((tier) => (
          <Button
            key={tier}
            size="sm"
            variant={difficultyFilter === tier ? 'default' : 'outline'}
            onClick={() => setDifficultyFilter(tier)}
          >
            {tier === 'ALL' ? 'All Levels' : tier}
          </Button>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {filtered.map((proj) => (
          <Card key={proj.id}>
            <CardHeader>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <FolderGit2 className="h-4 w-4 text-violet-600" />
                    <CardTitle className="text-base">{proj.title}</CardTitle>
                  </div>
                  <CardDescription className="flex items-center gap-2 text-xs">
                    <Clock className="h-3.5 w-3.5" />
                    {proj.estimatedDuration}
                  </CardDescription>
                </div>
                <div className="flex items-center gap-1.5">
                  <Badge
                    variant={
                      proj.difficulty === 'BEGINNER'
                        ? 'success'
                        : proj.difficulty === 'INTERMEDIATE'
                          ? 'blue'
                          : 'default'
                    }
                  >
                    {proj.difficulty}
                  </Badge>
                  <Badge variant="neutral">
                    {proj.source === 'GEMINI_AI'
                      ? 'Gemini AI'
                      : proj.source === 'RULE_BASED'
                        ? 'Rule-Based'
                        : 'Curated'}
                  </Badge>
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              <p className="text-sm text-slate-600 leading-relaxed">
                {proj.description}
              </p>

              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Skills Covered
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {proj.skillsCovered.map((skill) => {
                    const closesGap = missingSet.has(skill.toLowerCase());
                    return (
                      <Badge
                        key={skill}
                        variant={closesGap ? 'warning' : 'neutral'}
                      >
                        {skill}
                        {closesGap ? ' (Gap)' : ''}
                      </Badge>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Main Features
                </div>
                <ul className="list-disc pl-4 space-y-1 text-xs text-slate-700">
                  {proj.mainFeatures.map((feat, idx) => (
                    <li key={idx}>{feat}</li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
