import cors from 'cors';
import express from 'express';
import { env } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';
import analysisRoutes from './routes/analysisRoutes.js';
import authRoutes from './routes/authRoutes.js';
import profileRoutes from './routes/profileRoutes.js';
import progressRoutes from './routes/progressRoutes.js';
import recommendationRoutes from './routes/recommendationRoutes.js';
import roadmapRoutes from './routes/roadmapRoutes.js';
import roleRoutes from './routes/roleRoutes.js';
import skillRoutes from './routes/skillRoutes.js';

export function createApp() {
  const app = express();

  app.use(
    cors({
      origin: env.clientUrl,
      credentials: true
    })
  );
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'SkillLensAI API',
      geminiConfigured: Boolean(env.geminiApiKey),
      timestamp: new Date().toISOString()
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/profile', profileRoutes);
  app.use('/api/roles', roleRoutes);
  app.use('/api/skills', skillRoutes);
  app.use('/api/analysis', analysisRoutes);
  app.use('/api/roadmaps', roadmapRoutes);
  app.use('/api/recommendations', recommendationRoutes);
  app.use('/api/progress', progressRoutes);

  app.use((_req, res) => {
    res.status(404).json({ error: 'API endpoint not found' });
  });

  app.use(errorHandler);
  return app;
}
