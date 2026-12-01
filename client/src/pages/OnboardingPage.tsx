import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Compass, Plus, Trash2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { apiRequest } from '@/lib/api';
import { PROFICIENCY_LABELS } from '@/lib/utils';
import type { CareerRole, ProfileProject } from '@/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Textarea } from '@/components/ui/input';

interface DraftSkill {
  skillName: string;
  category: string;
  proficiency: number;
}

export function OnboardingPage() {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [roles, setRoles] = useState<CareerRole[]>([]);
  const [fullName, setFullName] = useState(user?.profile?.fullName || '');
  const [education, setEducation] = useState(user?.profile?.education || '');
  const [graduationYear, setGraduationYear] = useState(
    user?.profile?.graduationYear ? String(user.profile.graduationYear) : '2026'
  );
  const [selectedRoleId, setSelectedRoleId] = useState(
    user?.profile?.selectedRoleId || ''
  );
  const [certificationsText, setCertificationsText] = useState('');
  const [interestsText, setInterestsText] = useState('');
  const [projects, setProjects] = useState<ProfileProject[]>([
    { title: '', description: '' }
  ]);
  const [skills, setSkills] = useState<DraftSkill[]>([]);
  const [customSkillName, setCustomSkillName] = useState('');
  const [customSkillProficiency, setCustomSkillProficiency] = useState(2);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiRequest<{ roles: CareerRole[] }>('/api/roles')
      .then((res) => {
        setRoles(res.roles);
        if (!selectedRoleId && res.roles.length > 0) {
          setSelectedRoleId(res.roles[0].id);
        }
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Failed to load career roles.');
      });
  }, []);

  // Populate default role skills at proficiency 0..4 when user selects a role
  useEffect(() => {
    const role = roles.find((r) => r.id === selectedRoleId);
    if (!role) return;
    setSkills((prev) => {
      const existingByName = new Map(prev.map((s) => [s.skillName, s]));
      return role.roleSkills.map((rs) => ({
        skillName: rs.skillName,
        category: rs.category,
        proficiency: existingByName.get(rs.skillName)?.proficiency ?? 0
      }));
    });
  }, [selectedRoleId, roles]);

  const addCustomSkill = () => {
    const trimmed = customSkillName.trim();
    if (!trimmed) return;
    if (skills.some((s) => s.skillName.toLowerCase() === trimmed.toLowerCase())) {
      setCustomSkillName('');
      return;
    }
    setSkills((prev) => [
      ...prev,
      { skillName: trimmed, category: 'Technical', proficiency: customSkillProficiency }
    ]);
    setCustomSkillName('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!selectedRoleId) {
      setError('Please select a target career role.');
      return;
    }

    setSaving(true);
    try {
      const certifications = certificationsText
        .split(',')
        .map((c) => c.trim())
        .filter(Boolean);
      const careerInterests = interestsText
        .split(',')
        .map((i) => i.trim())
        .filter(Boolean);
      const cleanedProjects = projects.filter((p) => p.title.trim().length > 0);

      await apiRequest('/api/profile/onboarding', {
        method: 'POST',
        body: JSON.stringify({
          fullName: fullName.trim(),
          education: education.trim(),
          graduationYear: graduationYear ? Number(graduationYear) : null,
          certifications,
          projects: cleanedProjects,
          careerInterests,
          selectedRoleId,
          skills
        })
      });

      await refreshUser();
      navigate('/app/dashboard', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save onboarding.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600 text-white">
            <Compass className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Complete Your SkillLensAI Profile
            </h1>
            <p className="text-sm text-slate-600">
              Provide your background, target role, and starting skill levels to
              calculate your baseline readiness.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Section 1: Academic & Personal Background */}
          <Card>
            <CardHeader>
              <CardTitle>1. Academic & Career Background</CardTitle>
              <CardDescription>
                Stored in your MySQL profile to personalize roadmaps and projects.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700" htmlFor="ob-name">
                  Full Name *
                </label>
                <Input
                  id="ob-name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  placeholder="e.g., Priya Nair"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700" htmlFor="ob-edu">
                  Education / Degree *
                </label>
                <Input
                  id="ob-edu"
                  value={education}
                  onChange={(e) => setEducation(e.target.value)}
                  required
                  placeholder="e.g., B.E. Computer Science & Engineering"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700" htmlFor="ob-grad">
                  Graduation Year
                </label>
                <Input
                  id="ob-grad"
                  type="number"
                  min={1990}
                  max={2035}
                  value={graduationYear}
                  onChange={(e) => setGraduationYear(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700" htmlFor="ob-interests">
                  Career Interests (comma-separated)
                </label>
                <Input
                  id="ob-interests"
                  value={interestsText}
                  onChange={(e) => setInterestsText(e.target.value)}
                  placeholder="Backend Systems, Cloud APIs, Applied AI"
                />
              </div>
              <div className="sm:col-span-2 space-y-1.5">
                <label className="text-xs font-medium text-slate-700" htmlFor="ob-certs">
                  Certifications (comma-separated)
                </label>
                <Input
                  id="ob-certs"
                  value={certificationsText}
                  onChange={(e) => setCertificationsText(e.target.value)}
                  placeholder="AWS Cloud Practitioner, Meta Front-End Developer"
                />
              </div>
            </CardContent>
          </Card>

          {/* Section 2: Target Career Role */}
          <Card>
            <CardHeader>
              <CardTitle>2. Target Career Role</CardTitle>
              <CardDescription>
                Choose the engineering role you want SkillLensAI to benchmark your
                skills against.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2">
              {roles.map((role) => {
                const active = role.id === selectedRoleId;
                return (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => setSelectedRoleId(role.id)}
                    className={`rounded-xl border p-4 text-left transition-all ${
                      active
                        ? 'border-violet-600 bg-violet-50/70 ring-1 ring-violet-600'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-900">{role.title}</span>
                      {active && <CheckCircle2 className="h-4 w-4 text-violet-600" />}
                    </div>
                    <p className="mt-1 text-xs text-slate-600">{role.subtitle}</p>
                    <div className="mt-2.5 flex items-center gap-2">
                      <Badge variant="neutral">{role.roleSkills.length} Skills</Badge>
                      <Badge variant="blue">{role.estimatedTimeline}</Badge>
                    </div>
                  </button>
                );
              })}
            </CardContent>
          </Card>

          {/* Section 3: Technical Skills & Proficiency (0-4) */}
          <Card>
            <CardHeader>
              <CardTitle>3. Technical Skills & Self-Reported Proficiency (0–4)</CardTitle>
              <CardDescription>
                0 = Not started · 1 = Beginner · 2 = Intermediate · 3 = Advanced · 4 =
                Proficient
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2.5">
                {skills.map((skill, idx) => (
                  <div
                    key={skill.skillName}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-lg border border-slate-200 px-3.5 py-2.5"
                  >
                    <div>
                      <div className="text-sm font-medium text-slate-900">
                        {skill.skillName}
                      </div>
                      <div className="text-xs text-slate-500">{skill.category}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        aria-label={`Proficiency for ${skill.skillName}`}
                        value={skill.proficiency}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          setSkills((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, proficiency: val } : item
                            )
                          );
                        }}
                        className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-violet-500"
                      >
                        {[0, 1, 2, 3, 4].map((level) => (
                          <option key={level} value={level}>
                            {level} — {PROFICIENCY_LABELS[level]}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
                <Input
                  value={customSkillName}
                  onChange={(e) => setCustomSkillName(e.target.value)}
                  placeholder="Add another skill (e.g., Docker)"
                  className="sm:w-64"
                />
                <select
                  value={customSkillProficiency}
                  onChange={(e) => setCustomSkillProficiency(Number(e.target.value))}
                  className="h-10 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-800"
                >
                  {[0, 1, 2, 3, 4].map((level) => (
                    <option key={level} value={level}>
                      {level} — {PROFICIENCY_LABELS[level]}
                    </option>
                  ))}
                </select>
                <Button type="button" variant="outline" onClick={addCustomSkill}>
                  <Plus className="h-4 w-4" />
                  Add Skill
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Section 4: Past Projects */}
          <Card>
            <CardHeader>
              <CardTitle>4. Projects Completed</CardTitle>
              <CardDescription>
                List academic or personal projects you have built.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {projects.map((proj, index) => (
                <div
                  key={index}
                  className="grid gap-2 rounded-lg border border-slate-200 p-3 sm:grid-cols-12"
                >
                  <Input
                    className="sm:col-span-4"
                    placeholder="Project title"
                    value={proj.title}
                    onChange={(e) =>
                      setProjects((prev) =>
                        prev.map((p, i) =>
                          i === index ? { ...p, title: e.target.value } : p
                        )
                      )
                    }
                  />
                  <Textarea
                    className="sm:col-span-7 min-h-[40px]"
                    placeholder="Brief description & tech stack"
                    value={proj.description || ''}
                    onChange={(e) =>
                      setProjects((prev) =>
                        prev.map((p, i) =>
                          i === index ? { ...p, description: e.target.value } : p
                        )
                      )
                    }
                  />
                  <div className="sm:col-span-1 flex items-center justify-end">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() =>
                        setProjects((prev) =>
                          prev.length > 1 ? prev.filter((_, i) => i !== index) : prev
                        )
                      }
                      aria-label="Remove project"
                    >
                      <Trash2 className="h-4 w-4 text-slate-400" />
                    </Button>
                  </div>
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setProjects((prev) => [...prev, { title: '', description: '' }])
                }
              >
                <Plus className="h-4 w-4" />
                Add Another Project
              </Button>
            </CardContent>
          </Card>

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="flex justify-end">
            <Button type="submit" size="lg" disabled={saving}>
              {saving ? 'Saving Profile...' : 'Save & Go to Dashboard'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
