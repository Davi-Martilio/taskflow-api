import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { authenticate } from '../middlewares/authenticate';
import { createTaskSchema, updateTaskSchema } from '../schemas/task.schema';

const router = Router();
router.use(authenticate);

router.post('/', async (req, res) => {
  const result = createTaskSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(422).json({ error: result.errors });
  }
  
  const task = await prisma.task.create({
    data: {
      ...result.data,
      userId: req.user!.id,
    },
    include: { project: true }
  });
  
  res.status(201).json(task);
});

router.get('/', async (req, res) => {
  const tasks = await prisma.task.findMany({
    where: { userId: req.user!.id },
    include: { project: true }
  });
  
  res.json(tasks);
});

router.get('/:id', async (req, res) => {
  const task = await prisma.task.findUnique({
    where: { id: req.params.id },
    include: { project: true, user: { select: { id: true, name: true, email: true } } }
  });
  
  if (!task) {
    return res.status(404).json({ error: 'Tarefa não encontrada' });
  }
  
  if (task.userId !== req.user!.id && req.user!.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Acesso negado' });
  }
  
  res.json(task);
});

router.put('/:id', async (req, res) => {
  const result = updateTaskSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(422).json({ error: result.errors });
  }
  
  const task = await prisma.task.findUnique({ where: { id: req.params.id } });
  if (!task) {
    return res.status(404).json({ error: 'Tarefa não encontrada' });
  }
  
  if (task.userId !== req.user!.id && req.user!.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Acesso negado' });
  }
  
  const updated = await prisma.task.update({
    where: { id: req.params.id },
    data: result.data
  });
  
  res.json(updated);
});

router.delete('/:id', async (req, res) => {
  const task = await prisma.task.findUnique({ where: { id: req.params.id } });
  if (!task) {
    return res.status(404).json({ error: 'Tarefa não encontrada' });
  }
  
  if (task.userId !== req.user!.id && req.user!.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Acesso negado' });
  }
  
  await prisma.task.delete({ where: { id: req.params.id } });
  res.status(204).send();
});

export default router;