import { useEffect, useState } from 'react';
import { Briefcase, CheckCircle2, Clock } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { apiRequest } from '@/lib/api';
import { PROFICIENCY_LABELS } from '@/lib/utils';
import type { CareerRole } from '@/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export function CareerRolesPage() {
  const { user, refreshUser } = useAuth();
  const [roles, setRoles] = useState<CareerRole[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectingId, setSelectingId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    apiRequest<{ roles: CareerRole[] }>('/api/roles')
      .then((res) => setRoles(res.roles))
      .finally(() => setLoading(false));
  }, []);

  const handleSelectRole = async (role: CareerRole) => {
    setSelectingId(role.id);
    setMessage(null);
    try {
      await apiRequest('/api/roles/select', {
        method: 'POST',
        body: JSON.stringify({ roleId: role.id })
      });
      await refreshUser();
      setMessage(`Target role updated to ${role.title}. Readiness score recalculated.`);
    } finally {
      setSelectingId(null);
    }
  };

  if (loading) {
    return <div className="h-48 animate-pulse rounded-xl bg-slate-200" />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Target Career Roles
        </h1>
        <p className="text-sm text-slate-600">
          Inspect industry skill weights and required proficiencies (0–4 scale) for
          each supported role.
        </p>
      </div>

      {message && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {message}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {roles.map((role) => {
          const isSelected = user?.profile?.selectedRoleId === role.id;
          const totalWeight = role.roleSkills.reduce((sum, s) => sum + s.weight, 0);

          return (
            <Card
              key={role.id}
              className={
                isSelected ? 'border-violet-500 ring-1 ring-violet-500/40' : undefined
              }
            >
              <CardHeader>
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Briefcase className="h-4 w-4 text-violet-600" />
                      <CardTitle className="text-lg">{role.title}</CardTitle>
                    </div>
                    <CardDescription>{role.subtitle}</CardDescription>
                  </div>
                  {isSelected && (
                    <Badge variant="success">
                      <CheckCircle2 className="h-3 w-3" />
                      Active Target
                    </Badge>
                  )}
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                <p className="text-sm text-slate-600 leading-relaxed">
                  {role.description}
                </p>

                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <Badge variant="blue">{role.category}</Badge>
                  <Badge variant="neutral">
                    <Clock className="h-3 w-3" />
                    {role.estimatedTimeline}
                  </Badge>
                  <Badge variant="neutral">Total Weight: {totalWeight}</Badge>
                </div>

                <div className="overflow-x-auto rounded-lg border border-slate-200">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                      <tr>
                        <th className="px-3 py-2 font-semibold">Required Skill</th>
                        <th className="px-3 py-2 font-semibold">Target</th>
                        <th className="px-3 py-2 font-semibold">Weight</th>
                        <th className="px-3 py-2 font-semibold">Priority</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {role.roleSkills.map((rs) => (
                        <tr key={rs.id}>
                          <td className="px-3 py-2 font-medium text-slate-900">
                            {rs.skillName}
                          </td>
                          <td className="px-3 py-2 text-slate-600">
                            Lv {rs.requiredProficiency} ({PROFICIENCY_LABELS[rs.requiredProficiency]})
                          </td>
                          <td className="px-3 py-2 text-slate-700">{rs.weight}</td>
                          <td className="px-3 py-2">
                            <Badge
                              variant={
                                rs.priority === 'CRITICAL'
                                  ? 'danger'
                                  : rs.priority === 'HIGH'
                                    ? 'warning'
                                    : 'neutral'
                              }
                            >
                              {rs.priority}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="flex justify-end pt-1">
                  <Button
                    variant={isSelected ? 'outline' : 'default'}
                    disabled={isSelected || selectingId === role.id}
                    onClick={() => handleSelectRole(role)}
                  >
                    {isSelected
                      ? 'Selected Role'
                      : selectingId === role.id
                        ? 'Updating...'
                        : `Select ${role.title}`}
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
