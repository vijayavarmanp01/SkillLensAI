import { useState } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { apiRequest } from '@/lib/api';
import type { ProfileProject } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Textarea } from '@/components/ui/input';

export function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const profile = user?.profile;

  const [fullName, setFullName] = useState(profile?.fullName || '');
  const [education, setEducation] = useState(profile?.education || '');
  const [graduationYear, setGraduationYear] = useState(
    profile?.graduationYear ? String(profile.graduationYear) : ''
  );
  const [certifications, setCertifications] = useState(
    Array.isArray(profile?.certifications) ? profile.certifications.join(', ') : ''
  );
  const [careerInterests, setCareerInterests] = useState(
    Array.isArray(profile?.careerInterests) ? profile.careerInterests.join(', ') : ''
  );
  const [projects, setProjects] = useState<ProfileProject[]>(
    Array.isArray(profile?.projects) && profile.projects.length > 0
      ? profile.projects
      : [{ title: '', description: '' }]
  );
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg(null);
    try {
      await apiRequest('/api/profile', {
        method: 'PUT',
        body: JSON.stringify({
          fullName: fullName.trim(),
          education: education.trim(),
          graduationYear: graduationYear ? Number(graduationYear) : null,
          certifications: certifications
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          careerInterests: careerInterests
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          projects: projects.filter((p) => p.title.trim().length > 0),
          onboardingCompleted: true
        })
      });
      await refreshUser();
      setSavedMsg('Profile saved to MySQL successfully.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Profile Settings
        </h1>
        <p className="text-sm text-slate-600">
          Update your academic background, certifications, interests, and past projects.
        </p>
      </div>

      {savedMsg && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {savedMsg}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-5">
        <Card>
          <CardHeader>
            <CardTitle>Personal & Academic Details</CardTitle>
            <CardDescription>Account Email: {user?.email}</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700">Full Name</label>
              <Input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700">Education</label>
              <Input
                value={education}
                onChange={(e) => setEducation(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700">Graduation Year</label>
              <Input
                type="number"
                value={graduationYear}
                onChange={(e) => setGraduationYear(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700">
                Career Interests
              </label>
              <Input
                value={careerInterests}
                onChange={(e) => setCareerInterests(e.target.value)}
                placeholder="Comma-separated"
              />
            </div>
            <div className="sm:col-span-2 space-y-1.5">
              <label className="text-xs font-medium text-slate-700">
                Certifications
              </label>
              <Input
                value={certifications}
                onChange={(e) => setCertifications(e.target.value)}
                placeholder="Comma-separated"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Projects</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {projects.map((proj, index) => (
              <div key={index} className="grid gap-2 sm:grid-cols-12">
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
                  placeholder="Project description"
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
              Add Project
            </Button>
          </CardContent>
        </Card>

        <Button type="submit" disabled={saving}>
          <Save className="h-4 w-4" />
          {saving ? 'Saving...' : 'Save Changes'}
        </Button>
      </form>
    </div>
  );
}
