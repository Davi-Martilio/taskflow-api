import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { hashPassword, verifyPassword, generateToken } from '../lib/auth';
import { registerSchema, loginSchema } from '../schemas/user.schema';
import { authenticate } from '../middlewares/authenticate';

const router = Router();

router.post('/register', async (req, res) => {
  const result = registerSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(422).json({ error: result.errors });
  }
  
  const { name, email, password } = result.data;
  
  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    return res.status(400).json({ error: 'Email já cadastrado' });
  }
  
  const hashedPassword = await hashPassword(password);
  
  const user = await prisma.user.create({
    data: { name, email, password: hashedPassword },
    select: { id: true, name: true, email: true, role: true, createdAt: true }
  });
  
  const token = generateToken({ id: user.id, email: user.email, role: user.role });
  
  res.status(201).json({ user, token });
});

router.post('/login', async (req, res) => {
  const result = loginSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(422).json({ error: result.errors });
  }
  
  const { email, password } = result.data;
  
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return res.status(401).json({ error: 'Credenciais inválidas' });
  }
  
  const validPassword = await verifyPassword(password, user.password);
  if (!validPassword) {
    return res.status(401).json({ error: 'Credenciais inválidas' });
  }
  
  const token = generateToken({ id: user.id, email: user.email, role: user.role });
  
  const { password: _, ...userWithoutPassword } = user;
  res.json({ user: userWithoutPassword, token });
});

router.get('/me', authenticate, async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user!.id },
    select: { id: true, name: true, email: true, role: true, createdAt: true }
  });
  
  if (!user) {
    return res.status(404).json({ error: 'Usuário não encontrado' });
  }
  
  res.json(user);
});

export default router;