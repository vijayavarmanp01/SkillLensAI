import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';

describe('Critical API Security & Health Endpoints', () => {
  const app = createApp();

  it('GET /api/health returns 200 OK with service status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.service).toBe('SkillLensAI API');
  });

  it('rejects unauthenticated access to protected routes with 401', async () => {
    const protectedEndpoints = [
      '/api/auth/me',
      '/api/profile',
      '/api/skills',
      '/api/analysis/dashboard',
      '/api/analysis/readiness',
      '/api/analysis/skill-gaps',
      '/api/roadmaps/current',
      '/api/recommendations/projects',
      '/api/recommendations/resources',
      '/api/progress/history'
    ];

    for (const path of protectedEndpoints) {
      const res = await request(app).get(path);
      expect(res.status).toBe(401);
    }
  });

  it('rejects invalid registration payload with 400 validation error', async () => {
    const res = await request(app).post('/api/auth/register').send({
      email: 'not-an-email',
      password: '123',
      fullName: 'A'
    });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Validation failed');
  });
});
