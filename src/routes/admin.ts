import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { authenticate } from '../middlewares/authenticate';
import { requireAdmin } from '../middlewares/authorize';

const router = Router();
router.use(authenticate);
router.use(requireAdmin);

router.get('/users', async (req, res) => {
  const users = await prisma.user.findMany({
    select: { id: true, name: true, email: true, role: true, createdAt: true }
  });
  res.json(users);
});

router.get('/stats', async (req, res) => {
  const [totalUsers, totalProjects, totalTasks] = await Promise.all([
    prisma.user.count(),
    prisma.project.count(),
    prisma.task.count(),
  ]);
  
  res.json({ totalUsers, totalProjects, totalTasks });
});

export default router;