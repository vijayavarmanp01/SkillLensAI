import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { authenticateToken, type AuthenticatedRequest } from '../middleware/auth.js';

const router = Router();
router.use(authenticateToken);

router.get('/history', async (req: AuthenticatedRequest, res, next) => {
  try {
    const history = await prisma.progressHistory.findMany({
      where: { userId: req.user!.userId },
      include: {
        role: { select: { id: true, title: true, slug: true } }
      },
      orderBy: { recordedAt: 'asc' },
      take: 60
    });

    res.json({ history });
  } catch (err) {
    next(err);
  }
});

export default router;
