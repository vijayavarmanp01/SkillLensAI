import { beforeEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';

// Stateful in-memory Prisma double to verify the complete 13-step Express + JWT + bcrypt user journey
const store = {
  users: [] as any[],
  profiles: [] as any[],
  roles: [
    {
      id: 'role-swe',
      slug: 'software-engineer',
      title: 'Software Engineer',
      subtitle: 'Algorithms & Systems',
      description: 'Core engineering role',
      category: 'Core Engineering',
      estimatedTimeline: '8-12 Weeks',
      roleSkills: [
        {
          id: 'rs-1',
          roleId: 'role-swe',
          skillName: 'Data Structures & Algorithms',
          skillSlug: 'data-structures-algorithms',
          category: 'CS Fundamentals',
          requiredProficiency: 4,
          weight: 50,
          priority: 'CRITICAL',
          rationale: 'Core problem solving'
        },
        {
          id: 'rs-2',
          roleId: 'role-swe',
          skillName: 'SQL & Relational Databases',
          skillSlug: 'sql-relational-databases',
          category: 'Databases',
          requiredProficiency: 3,
          weight: 50,
          priority: 'HIGH',
          rationale: 'Relational persistence'
        }
      ]
    }
  ] as any[],
  userSkills: [] as any[],
  assessments: [] as any[],
  roadmaps: [] as any[],
  roadmapItems: [] as any[],
  projects: [
    {
      id: 'proj-1',
      userId: null,
      roleId: 'role-swe',
      title: 'URL Shortener',
      description: 'Scalable shortener',
      skillsCovered: ['SQL & Relational Databases'],
      difficulty: 'INTERMEDIATE',
      estimatedDuration: '2 Weeks',
      mainFeatures: ['MySQL schema'],
      source: 'SEEDED',
      createdAt: new Date()
    }
  ] as any[],
  resources: [
    {
      id: 'res-1',
      roleId: 'role-swe',
      topic: 'SQL',
      skillSlug: 'sql-relational-databases',
      title: 'SQLBolt',
      platform: 'SQLBolt',
      difficulty: 'BEGINNER',
      url: 'https://sqlbolt.com/'
    }
  ] as any[],
  progressHistory: [] as any[]
};

let seq = 1;
const nextId = (prefix: string) => `${prefix}-${seq++}`;

vi.mock('../lib/prisma.js', () => {
  const attachProfileRelations = (profile: any) => {
    if (!profile) return null;
    const role = store.roles.find((r) => r.id === profile.selectedRoleId) ?? null;
    return { ...profile, selectedRole: role };
  };

  return {
    prisma: {
      user: {
        findUnique: async ({ where, include }: any) => {
          const u = store.users.find((x) =>
            where.email ? x.email === where.email : x.id === where.id
          );
          if (!u) return null;
          if (!include) return { ...u };
          const profile = attachProfileRelations(
            store.profiles.find((p) => p.userId === u.id)
          );
          return { ...u, profile };
        },
        create: async ({ data }: any) => {
          const user = {
            id: nextId('usr'),
            email: data.email,
            passwordHash: data.passwordHash,
            createdAt: new Date(),
            updatedAt: new Date()
          };
          store.users.push(user);
          const profile = {
            id: nextId('prof'),
            userId: user.id,
            fullName: data.profile.create.fullName,
            education: '',
            graduationYear: null,
            certifications: [],
            projects: [],
            careerInterests: [],
            onboardingCompleted: false,
            selectedRoleId: null
          };
          store.profiles.push(profile);
          return { ...user, profile: attachProfileRelations(profile) };
        }
      },
      careerRole: {
        findMany: async () => store.roles,
        findUnique: async ({ where }: any) =>
          store.roles.find((r) => r.id === where.id || r.slug === where.slug) ?? null,
        findFirst: async ({ where }: any) =>
          store.roles.find((r) =>
            where.OR.some((c: any) => (c.id && r.id === c.id) || (c.slug && r.slug === c.slug))
          ) ?? null
      },
      profile: {
        findUnique: async ({ where }: any) =>
          attachProfileRelations(
            store.profiles.find((p) => p.userId === where.userId)
          ),
        update: async ({ where, data }: any) => {
          const idx = store.profiles.findIndex((p) => p.userId === where.userId);
          store.profiles[idx] = { ...store.profiles[idx], ...data };
          return attachProfileRelations(store.profiles[idx]);
        }
      },
      userSkill: {
        findMany: async ({ where }: any) =>
          store.userSkills.filter((s) => s.userId === where.userId),
        findUnique: async ({ where }: any) =>
          store.userSkills.find((s) => s.id === where.id) ?? null,
        upsert: async ({ where, update, create }: any) => {
          const existingIdx = store.userSkills.findIndex(
            (s) =>
              s.userId === where.userId_skillSlug.userId &&
              s.skillSlug === where.userId_skillSlug.skillSlug
          );
          if (existingIdx >= 0) {
            store.userSkills[existingIdx] = {
              ...store.userSkills[existingIdx],
              ...update,
              updatedAt: new Date()
            };
            return store.userSkills[existingIdx];
          }
          const created = {
            id: nextId('skill'),
            ...create,
            verifiedAt: create.verifiedAt ?? null,
            createdAt: new Date(),
            updatedAt: new Date()
          };
          store.userSkills.push(created);
          return created;
        },
        update: async ({ where, data }: any) => {
          const idx = store.userSkills.findIndex((s) => s.id === where.id);
          store.userSkills[idx] = {
            ...store.userSkills[idx],
            ...data,
            updatedAt: new Date()
          };
          return store.userSkills[idx];
        },
        delete: async ({ where }: any) => {
          store.userSkills = store.userSkills.filter((s) => s.id !== where.id);
        }
      },
      assessment: {
        findMany: async ({ where }: any) =>
          store.assessments.filter((a) => a.userId === where.userId),
        create: async ({ data }: any) => {
          const rec = { id: nextId('assess'), ...data, completedAt: new Date() };
          store.assessments.push(rec);
          return rec;
        }
      },
      learningRoadmap: {
        findFirst: async ({ where }: any) => {
          const rm = [...store.roadmaps]
            .reverse()
            .find((r) => r.userId === where.userId && r.roleId === where.roleId);
          if (!rm) return null;
          return {
            ...rm,
            role: store.roles.find((r) => r.id === rm.roleId),
            items: store.roadmapItems
              .filter((it) => it.roadmapId === rm.id)
              .sort((a, b) => a.orderIndex - b.orderIndex)
          };
        },
        create: async ({ data }: any) => {
          const rm = {
            id: nextId('rm'),
            userId: data.userId,
            roleId: data.roleId,
            title: data.title,
            summary: data.summary,
            generationMode: data.generationMode,
            readinessAtGeneration: data.readinessAtGeneration,
            gapSnapshot: data.gapSnapshot,
            createdAt: new Date()
          };
          store.roadmaps.push(rm);
          const createdItems = data.items.create.map((it: any) => {
            const row = {
              id: nextId('item'),
              roadmapId: rm.id,
              isCompleted: false,
              completedAt: null,
              ...it
            };
            store.roadmapItems.push(row);
            return row;
          });
          return {
            ...rm,
            role: store.roles.find((r) => r.id === rm.roleId),
            items: createdItems
          };
        }
      },
      roadmapItem: {
        count: async ({ where }: any) =>
          store.roadmapItems.filter((it) => {
            if (where.isCompleted !== undefined && it.isCompleted !== where.isCompleted) {
              return false;
            }
            const rm = store.roadmaps.find((r) => r.id === it.roadmapId);
            return rm?.userId === where.roadmap.userId;
          }).length,
        findUnique: async ({ where }: any) => {
          const it = store.roadmapItems.find((i) => i.id === where.id);
          if (!it) return null;
          const rm = store.roadmaps.find((r) => r.id === it.roadmapId);
          return { ...it, roadmap: { userId: rm.userId, roleId: rm.roleId } };
        },
        update: async ({ where, data }: any) => {
          const idx = store.roadmapItems.findIndex((i) => i.id === where.id);
          store.roadmapItems[idx] = { ...store.roadmapItems[idx], ...data };
          return store.roadmapItems[idx];
        }
      },
      projectRecommendation: {
        findMany: async ({ where }: any) =>
          store.projects.filter((p) => p.roleId === where.roleId)
      },
      learningResource: {
        findMany: async () => store.resources
      },
      progressHistory: {
        create: async ({ data }: any) => {
          const row = { id: nextId('prog'), ...data, recordedAt: new Date() };
          store.progressHistory.push(row);
          return row;
        },
        findMany: async ({ where }: any) =>
          store.progressHistory.filter((p) => p.userId === where.userId)
      }
    }
  };
});

import { createApp } from '../app.js';

describe('Full 13-Step Core User Journey', () => {
  beforeEach(() => {
    store.users = [];
    store.profiles = [];
    store.userSkills = [];
    store.assessments = [];
    store.roadmaps = [];
    store.roadmapItems = [];
    store.progressHistory = [];
  });

  it('completes register, login, onboarding, role, skills, readiness, gaps, roadmap, completion, update, and logout', async () => {
    const app = createApp();

    // 1. Register
    const regRes = await request(app).post('/api/auth/register').send({
      email: 'student@skilllens.ai',
      password: 'Password123',
      fullName: 'Ananya Rao'
    });
    expect(regRes.status).toBe(201);
    expect(regRes.body.token).toBeTruthy();

    // 2. Login
    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'student@skilllens.ai',
      password: 'Password123'
    });
    expect(loginRes.status).toBe(200);
    const token = loginRes.body.token as string;
    const auth = { Authorization: `Bearer ${token}` };

    // 3. Complete profile (onboarding)
    const onboardRes = await request(app)
      .post('/api/profile/onboarding')
      .set(auth)
      .send({
        fullName: 'Ananya Rao',
        education: 'B.Tech CSE',
        graduationYear: 2026,
        certifications: ['SQL Fundamentals'],
        projects: [{ title: 'Campus Portal', description: 'Express + MySQL' }],
        careerInterests: ['Backend Systems'],
        selectedRoleId: 'role-swe',
        skills: [
          {
            skillName: 'Data Structures & Algorithms',
            category: 'CS Fundamentals',
            proficiency: 2
          }
        ]
      });
    expect(onboardRes.status).toBe(200);
    expect(onboardRes.body.profile.onboardingCompleted).toBe(true);

    // 4. Select career role
    const roleSelectRes = await request(app)
      .post('/api/roles/select')
      .set(auth)
      .send({ roleId: 'role-swe' });
    expect(roleSelectRes.status).toBe(200);

    // 5. Add skill
    const addSkillRes = await request(app)
      .post('/api/skills')
      .set(auth)
      .send({
        skillName: 'SQL & Relational Databases',
        skillSlug: 'sql-relational-databases',
        category: 'Databases',
        proficiency: 0
      });
    expect(addSkillRes.status).toBe(201);
    const sqlSkillId = addSkillRes.body.skill.id as string;

    // 6. Calculate readiness (DSA 2/4 = 50%, SQL 0/3 = 0%, equal weights => 25%)
    const readinessRes = await request(app)
      .get('/api/analysis/readiness')
      .set(auth);
    expect(readinessRes.status).toBe(200);
    expect(readinessRes.body.analysis.readinessScore).toBe(25);

    // 7. View skill gaps
    const gapsRes = await request(app)
      .get('/api/analysis/skill-gaps')
      .set(auth);
    expect(gapsRes.status).toBe(200);
    expect(gapsRes.body.analysis.missingSkillsCount).toBe(1);
    expect(gapsRes.body.analysis.partialSkillsCount).toBe(1);

    // 8. Generate roadmap (uses deterministic fallback when GEMINI_API_KEY is unset)
    const rmRes = await request(app)
      .post('/api/roadmaps/generate')
      .set(auth)
      .send({});
    expect(rmRes.status).toBe(201);
    expect(rmRes.body.roadmap.items.length).toBeGreaterThanOrEqual(2);
    const firstItemId = rmRes.body.roadmap.items[0].id as string;

    // 9. Complete a roadmap activity
    const toggleRes = await request(app)
      .patch(`/api/roadmaps/items/${firstItemId}/toggle`)
      .set(auth);
    expect(toggleRes.status).toBe(200);
    expect(toggleRes.body.item.isCompleted).toBe(true);

    // 10. Update proficiency (SQL 0 -> 3 => 100% completion on SQL)
    const patchSkillRes = await request(app)
      .patch(`/api/skills/${sqlSkillId}`)
      .set(auth)
      .send({ proficiency: 3 });
    expect(patchSkillRes.status).toBe(200);
    expect(patchSkillRes.body.skill.proficiency).toBe(3);

    // 11. Verify readiness score and dashboard update automatically (DSA 50% + SQL 100% => 75%)
    const dashRes = await request(app)
      .get('/api/analysis/dashboard')
      .set(auth);
    expect(dashRes.status).toBe(200);
    expect(dashRes.body.analysis.readinessScore).toBe(75);
    expect(dashRes.body.roadmapSummary.completedItems).toBe(1);
    expect(dashRes.body.recentProgress.length).toBeGreaterThanOrEqual(4);

    // 12. Logout
    const logoutRes = await request(app).post('/api/auth/logout');
    expect(logoutRes.status).toBe(200);

    // 13. Verify protected endpoints reject unauthenticated requests
    const unauthDash = await request(app).get('/api/analysis/dashboard');
    expect(unauthDash.status).toBe(401);
  });
});
