import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { authenticate } from '../middlewares/authenticate';
import { createProjectSchema, updateProjectSchema } from '../schemas/project.schema';

const router = Router();
router.use(authenticate);

router.post('/', async (req, res) => {
  const result = createProjectSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(422).json({ error: result.errors });
  }
  
  const project = await prisma.project.create({
    data: {
      ...result.data,
      userId: req.user!.id,
    }
  });
  
  res.status(201).json(project);
});

router.get('/', async (req, res) => {
  const projects = await prisma.project.findMany({
    where: { userId: req.user!.id },
    include: { tasks: true }
  });
  
  res.json(projects);
});

router.get('/:id', async (req, res) => {
  const project = await prisma.project.findUnique({
    where: { id: req.params.id },
    include: { tasks: true, user: { select: { id: true, name: true, email: true } } }
  });
  
  if (!project) {
    return res.status(404).json({ error: 'Projeto não encontrado' });
  }
  
  if (project.userId !== req.user!.id && req.user!.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Acesso negado' });
  }
  
  res.json(project);
});

router.put('/:id', async (req, res) => {
  const result = updateProjectSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(422).json({ error: result.errors });
  }
  
  const project = await prisma.project.findUnique({ where: { id: req.params.id } });
  if (!project) {
    return res.status(404).json({ error: 'Projeto não encontrado' });
  }
  
  if (project.userId !== req.user!.id && req.user!.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Acesso negado' });
  }
  
  const updated = await prisma.project.update({
    where: { id: req.params.id },
    data: result.data
  });
  
  res.json(updated);
});

router.delete('/:id', async (req, res) => {
  const project = await prisma.project.findUnique({ where: { id: req.params.id } });
  if (!project) {
    return res.status(404).json({ error: 'Projeto não encontrado' });
  }
  
  if (project.userId !== req.user!.id && req.user!.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Acesso negado' });
  }
  
  await prisma.project.delete({ where: { id: req.params.id } });
  res.status(204).send();
});

export default router;