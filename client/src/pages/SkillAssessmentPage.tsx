import { useCallback, useEffect, useState } from 'react';
import {
  Award,
  CheckCircle2,
  ClipboardCheck,
  Plus,
  ShieldCheck,
  Trash2,
  UserCheck
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { apiRequest } from '@/lib/api';
import { PROFICIENCY_LABELS } from '@/lib/utils';
import type { AssessmentRecord, UserSkill } from '@/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';

interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
}

interface QuizResult {
  assessment: AssessmentRecord;
  review: Array<{
    questionId: string;
    isCorrect: boolean;
    correctIndex: number;
    explanation: string;
  }>;
}

export function SkillAssessmentPage() {
  const { user } = useAuth();
  const [skills, setSkills] = useState<UserSkill[]>([]);
  const [assessments, setAssessments] = useState<AssessmentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Add/edit skill form
  const [skillName, setSkillName] = useState('');
  const [category, setCategory] = useState('Technical');
  const [proficiency, setProficiency] = useState(2);
  const [saving, setSaving] = useState(false);

  // Verification quiz modal
  const [quizOpen, setQuizOpen] = useState(false);
  const [quizSkill, setQuizSkill] = useState<{
    slug: string;
    name: string;
    category: string;
  } | null>(null);
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [submittingQuiz, setSubmittingQuiz] = useState(false);
  const [quizResult, setQuizResult] = useState<QuizResult | null>(null);

  const loadSkills = useCallback(async () => {
    const res = await apiRequest<{
      skills: UserSkill[];
      assessments: AssessmentRecord[];
    }>('/api/skills');
    setSkills(res.skills);
    setAssessments(res.assessments);
  }, []);

  useEffect(() => {
    loadSkills().finally(() => setLoading(false));
  }, [loadSkills]);

  const handleSaveSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!skillName.trim()) return;
    setSaving(true);
    setStatusMessage(null);
    try {
      await apiRequest('/api/skills', {
        method: 'POST',
        body: JSON.stringify({
          skillName: skillName.trim(),
          category: category.trim() || 'Technical',
          proficiency
        })
      });
      setSkillName('');
      await loadSkills();
      setStatusMessage('Skill proficiency saved to MySQL (marked Self-Reported).');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickUpdate = async (skill: UserSkill, nextLevel: number) => {
    await apiRequest(`/api/skills/${skill.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ proficiency: nextLevel })
    });
    await loadSkills();
    setStatusMessage(
      `Updated ${skill.skillName} to Level ${nextLevel} (${PROFICIENCY_LABELS[nextLevel]}).`
    );
  };

  const handleSetRequiredSkill = async (
    name: string,
    slug: string,
    cat: string,
    level: number
  ) => {
    await apiRequest('/api/skills', {
      method: 'POST',
      body: JSON.stringify({
        skillName: name,
        skillSlug: slug,
        category: cat,
        proficiency: level
      })
    });
    await loadSkills();
    setStatusMessage(`Saved ${name} at Level ${level} (${PROFICIENCY_LABELS[level]}).`);
  };

  const handleDeleteSkill = async (id: string) => {
    await apiRequest(`/api/skills/${id}`, { method: 'DELETE' });
    await loadSkills();
  };

  const openVerificationQuiz = async (slug: string, name: string, cat: string) => {
    setQuizSkill({ slug, name, category: cat });
    setQuizResult(null);
    setSelectedAnswers({});
    setQuizOpen(true);

    const res = await apiRequest<{ questions: QuizQuestion[] }>(
      `/api/skills/assessments/${encodeURIComponent(slug)}?skillName=${encodeURIComponent(name)}`
    );
    setQuizQuestions(res.questions);
  };

  const submitQuiz = async () => {
    if (!quizSkill) return;
    const indices = quizQuestions.map((_, i) => selectedAnswers[i] ?? 0);
    setSubmittingQuiz(true);
    try {
      const res = await apiRequest<QuizResult>('/api/skills/assessments/submit', {
        method: 'POST',
        body: JSON.stringify({
          skillSlug: quizSkill.slug,
          skillName: quizSkill.name,
          category: quizSkill.category,
          selectedIndices: indices
        })
      });
      setQuizResult(res);
      await loadSkills();
    } finally {
      setSubmittingQuiz(false);
    }
  };

  const roleSkills = user?.profile?.selectedRole?.roleSkills ?? [];
  const userSkillMap = new Map(skills.map((s) => [s.skillSlug, s]));

  if (loading) {
    return <div className="h-56 animate-pulse rounded-xl bg-slate-200" />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Skill Assessment & Verification
          </h1>
          <p className="text-sm text-slate-600">
            Rate skills from 0 to 4 or take an assessment quiz to earn Verified
            status.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          <Badge variant="success">
            <ShieldCheck className="h-3.5 w-3.5" />
            Verified = Passed Assessment
          </Badge>
          <Badge variant="neutral">
            <UserCheck className="h-3.5 w-3.5" />
            Self-Reported = Manual Rating
          </Badge>
        </div>
      </div>

      {statusMessage && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {statusMessage}
        </div>
      )}

      {/* Required Skills for Selected Role */}
      {roleSkills.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>
              Required Skills for {user?.profile?.selectedRole?.title}
            </CardTitle>
            <CardDescription>
              Adjust your proficiency (0–4) directly or verify via assessment quiz.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {roleSkills.map((rs) => {
              const current = userSkillMap.get(rs.skillSlug);
              const currentLevel = current?.proficiency ?? 0;
              return (
                <div
                  key={rs.id}
                  className="flex flex-col md:flex-row md:items-center justify-between gap-3 rounded-xl border border-slate-200 p-3.5"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-sm text-slate-900">
                        {rs.skillName}
                      </span>
                      <Badge variant="blue">Target: Lv {rs.requiredProficiency}</Badge>
                      <Badge variant="neutral">Weight: {rs.weight}</Badge>
                      {current?.source === 'VERIFIED' ? (
                        <Badge variant="success">
                          <ShieldCheck className="h-3 w-3" />
                          Verified
                        </Badge>
                      ) : current ? (
                        <Badge variant="warning">Self-Reported</Badge>
                      ) : (
                        <Badge variant="neutral">Not Recorded (0)</Badge>
                      )}
                    </div>
                    <p className="text-xs text-slate-500">{rs.rationale}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <select
                      aria-label={`Set proficiency for ${rs.skillName}`}
                      value={currentLevel}
                      onChange={(e) =>
                        handleSetRequiredSkill(
                          rs.skillName,
                          rs.skillSlug,
                          rs.category,
                          Number(e.target.value)
                        )
                      }
                      className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-800"
                    >
                      {[0, 1, 2, 3, 4].map((lvl) => (
                        <option key={lvl} value={lvl}>
                          {lvl} — {PROFICIENCY_LABELS[lvl]}
                        </option>
                      ))}
                    </select>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        openVerificationQuiz(rs.skillSlug, rs.skillName, rs.category)
                      }
                    >
                      <ClipboardCheck className="h-3.5 w-3.5 text-violet-600" />
                      Verify Quiz
                    </Button>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}

      {/* Add Skill + Recorded Skills */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Add or Update Any Skill</CardTitle>
            <CardDescription>
              0 = Not started · 1 = Beginner · 2 = Intermediate · 3 = Advanced · 4 =
              Proficient
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSaveSkill} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700" htmlFor="skill-name">
                  Skill Name
                </label>
                <Input
                  id="skill-name"
                  placeholder="e.g., Docker, TypeScript, SQL"
                  value={skillName}
                  onChange={(e) => setSkillName(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700" htmlFor="skill-cat">
                  Category
                </label>
                <Input
                  id="skill-cat"
                  placeholder="Programming, Databases, Frontend..."
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700" htmlFor="skill-prof">
                  Proficiency Level (0–4)
                </label>
                <select
                  id="skill-prof"
                  value={proficiency}
                  onChange={(e) => setProficiency(Number(e.target.value))}
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900"
                >
                  {[0, 1, 2, 3, 4].map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl} — {PROFICIENCY_LABELS[lvl]}
                    </option>
                  ))}
                </select>
              </div>
              <Button type="submit" className="w-full" disabled={saving}>
                <Plus className="h-4 w-4" />
                {saving ? 'Saving...' : 'Save Skill'}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Your Recorded Skills ({skills.length})</CardTitle>
            <CardDescription>
              All skills saved in MySQL with clear verification source indicators.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {skills.length === 0 ? (
              <p className="text-sm text-slate-500">
                No skills saved yet. Add a skill or rate one above.
              </p>
            ) : (
              skills.map((skill) => (
                <div
                  key={skill.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-lg border border-slate-200 px-3.5 py-2.5"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-slate-900">
                        {skill.skillName}
                      </span>
                      {skill.source === 'VERIFIED' ? (
                        <Badge variant="success">
                          <ShieldCheck className="h-3 w-3" />
                          Verified
                        </Badge>
                      ) : (
                        <Badge variant="warning">Self-Reported</Badge>
                      )}
                    </div>
                    <p className="text-xs text-slate-500">
                      {skill.category} · Level {skill.proficiency} (
                      {PROFICIENCY_LABELS[skill.proficiency]})
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      aria-label={`Update ${skill.skillName}`}
                      value={skill.proficiency}
                      onChange={(e) =>
                        handleQuickUpdate(skill, Number(e.target.value))
                      }
                      className="h-8 rounded-md border border-slate-200 bg-white px-2 text-xs"
                    >
                      {[0, 1, 2, 3, 4].map((lvl) => (
                        <option key={lvl} value={lvl}>
                          {lvl} — {PROFICIENCY_LABELS[lvl]}
                        </option>
                      ))}
                    </select>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() =>
                        openVerificationQuiz(
                          skill.skillSlug,
                          skill.skillName,
                          skill.category
                        )
                      }
                      title="Verify via quiz"
                    >
                      <Award className="h-4 w-4 text-violet-600" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleDeleteSkill(skill.id)}
                      title="Delete skill"
                    >
                      <Trash2 className="h-4 w-4 text-slate-400" />
                    </Button>
                  </div>
                </div>
              ))
            )}

            {assessments.length > 0 && (
              <div className="pt-4 border-t border-slate-100">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                  Recent Verification Assessments
                </h4>
                <div className="space-y-1.5">
                  {assessments.slice(0, 4).map((a) => (
                    <div
                      key={a.id}
                      className="flex items-center justify-between text-xs text-slate-600"
                    >
                      <span>
                        {a.skillName} ({a.correctCount}/{a.totalQuestions} correct)
                      </span>
                      <Badge variant={a.passed ? 'success' : 'warning'}>
                        {a.scorePercent}% · Awarded Lv {a.awardedProficiency}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Assessment Quiz Dialog */}
      <Dialog open={quizOpen} onOpenChange={setQuizOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Skill Verification Assessment: {quizSkill?.name}
            </DialogTitle>
            <DialogDescription>
              Score 50%+ to earn Verified status. Higher scores award up to Level 4
              (Proficient).
            </DialogDescription>
          </DialogHeader>

          {!quizResult ? (
            <div className="space-y-4">
              {quizQuestions.map((q, qIdx) => (
                <div key={q.id} className="space-y-2 rounded-lg border border-slate-200 p-3">
                  <p className="text-sm font-medium text-slate-900">
                    {qIdx + 1}. {q.prompt}
                  </p>
                  <div className="space-y-1.5">
                    {q.options.map((opt, optIdx) => (
                      <label
                        key={optIdx}
                        className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer rounded-md px-2 py-1.5 hover:bg-slate-50"
                      >
                        <input
                          type="radio"
                          name={`q-${qIdx}`}
                          checked={(selectedAnswers[qIdx] ?? -1) === optIdx}
                          onChange={() =>
                            setSelectedAnswers((prev) => ({ ...prev, [qIdx]: optIdx }))
                          }
                        />
                        <span>{opt}</span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setQuizOpen(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={submitQuiz}
                  disabled={
                    submittingQuiz ||
                    Object.keys(selectedAnswers).length < quizQuestions.length
                  }
                >
                  {submittingQuiz ? 'Grading...' : 'Submit Assessment'}
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2 font-semibold text-emerald-900">
                    <CheckCircle2 className="h-5 w-5" />
                    Score: {quizResult.assessment.scorePercent}% (
                    {quizResult.assessment.correctCount}/
                    {quizResult.assessment.totalQuestions})
                  </div>
                  <p className="text-xs text-emerald-800 mt-1">
                    {quizSkill?.name} is now Verified at Level{' '}
                    {quizResult.assessment.awardedProficiency} (
                    {PROFICIENCY_LABELS[quizResult.assessment.awardedProficiency]}).
                  </p>
                </div>
                <Badge variant="success">Verified</Badge>
              </div>

              <div className="space-y-2">
                {quizResult.review.map((r, i) => (
                  <div
                    key={r.questionId}
                    className={`rounded-lg border p-2.5 text-xs ${
                      r.isCorrect
                        ? 'border-emerald-200 bg-emerald-50/50'
                        : 'border-amber-200 bg-amber-50/50'
                    }`}
                  >
                    <div className="font-semibold">
                      Question {i + 1}: {r.isCorrect ? 'Correct' : 'Incorrect'}
                    </div>
                    <div className="text-slate-600 mt-0.5">{r.explanation}</div>
                  </div>
                ))}
              </div>

              <div className="flex justify-end">
                <Button onClick={() => setQuizOpen(false)}>Done</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
