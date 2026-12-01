import { useEffect, useState } from 'react';
import { BookOpen, ExternalLink } from 'lucide-react';
import { apiRequest } from '@/lib/api';
import type { DifficultyLevel, LearningResource } from '@/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export function ResourcesPage() {
  const [resources, setResources] = useState<LearningResource[]>([]);
  const [difficulty, setDifficulty] = useState<'ALL' | DifficultyLevel>('ALL');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<{ resources: LearningResource[] }>('/api/recommendations/resources')
      .then((res) => setResources(res.resources))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="h-56 animate-pulse rounded-xl bg-slate-200" />;
  }

  const filtered =
    difficulty === 'ALL'
      ? resources
      : resources.filter((r) => r.difficulty === difficulty);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Verified Learning Resources
        </h1>
        <p className="text-sm text-slate-600">
          Official documentation and reputable study platforms matched to your role and
          highlighted when they address a current skill gap.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {(['ALL', 'BEGINNER', 'INTERMEDIATE', 'ADVANCED'] as const).map((tier) => (
          <Button
            key={tier}
            size="sm"
            variant={difficulty === tier ? 'default' : 'outline'}
            onClick={() => setDifficulty(tier)}
          >
            {tier === 'ALL' ? 'All Levels' : tier}
          </Button>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((res) => (
          <Card key={res.id}>
            <CardHeader className="pb-2">
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-blue-600" />
                    <CardTitle className="text-base">{res.title}</CardTitle>
                  </div>
                  <CardDescription>
                    {res.platform} · {res.topic}
                  </CardDescription>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <Badge
                    variant={
                      res.difficulty === 'BEGINNER'
                        ? 'success'
                        : res.difficulty === 'INTERMEDIATE'
                          ? 'blue'
                          : 'default'
                    }
                  >
                    {res.difficulty}
                  </Badge>
                  {res.addressesSkillGap && (
                    <Badge variant="warning">Addresses Gap</Badge>
                  )}
                </div>
              </div>
            </CardHeader>

            <CardContent className="flex items-center justify-between pt-2">
              <span className="text-xs text-slate-500 truncate max-w-[65%]">
                {res.url}
              </span>
              <Button size="sm" variant="outline" asChild>
                <a href={res.url} target="_blank" rel="noopener noreferrer">
                  Open Resource
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
