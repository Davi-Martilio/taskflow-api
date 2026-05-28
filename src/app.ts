import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth';
import projectRoutes from './routes/projects';
import taskRoutes from './routes/tasks';
import adminRoutes from './routes/admin';

export function createApp() {
  const app = express();
  
  app.use(cors());
  app.use(express.json());
  
  app.use('/auth', authRoutes);
  app.use('/projects', projectRoutes);
  app.use('/tasks', taskRoutes);
  app.use('/admin', adminRoutes);
  
  app.get('/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date().toISOString() });
  });
  
  app.use((req, res) => {
    res.status(404).json({ error: 'Rota não encontrada' });
  });
  
  app.use((err: any, req: any, res: any, next: any) => {
    console.error(err);
    res.status(500).json({ error: 'Erro interno do servidor' });
  });
  
  return app;
}