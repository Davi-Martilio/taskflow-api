"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const prisma_1 = require("../lib/prisma");
const authenticate_1 = require("../middlewares/authenticate");
const task_schema_1 = require("../schemas/task.schema");
const router = (0, express_1.Router)();
router.use(authenticate_1.authenticate);
router.post('/', async (req, res) => {
    const result = task_schema_1.createTaskSchema.safeParse(req.body);
    if (!result.success) {
        return res.status(422).json({ error: result.errors });
    }
    const task = await prisma_1.prisma.task.create({
        data: {
            ...result.data,
            userId: req.user.id,
        },
        include: { project: true }
    });
    res.status(201).json(task);
});
router.get('/', async (req, res) => {
    const tasks = await prisma_1.prisma.task.findMany({
        where: { userId: req.user.id },
        include: { project: true }
    });
    res.json(tasks);
});
router.get('/:id', async (req, res) => {
    const task = await prisma_1.prisma.task.findUnique({
        where: { id: req.params.id },
        include: { project: true, user: { select: { id: true, name: true, email: true } } }
    });
    if (!task) {
        return res.status(404).json({ error: 'Tarefa não encontrada' });
    }
    if (task.userId !== req.user.id && req.user.role !== 'ADMIN') {
        return res.status(403).json({ error: 'Acesso negado' });
    }
    res.json(task);
});
router.put('/:id', async (req, res) => {
    const result = task_schema_1.updateTaskSchema.safeParse(req.body);
    if (!result.success) {
        return res.status(422).json({ error: result.errors });
    }
    const task = await prisma_1.prisma.task.findUnique({ where: { id: req.params.id } });
    if (!task) {
        return res.status(404).json({ error: 'Tarefa não encontrada' });
    }
    if (task.userId !== req.user.id && req.user.role !== 'ADMIN') {
        return res.status(403).json({ error: 'Acesso negado' });
    }
    const updated = await prisma_1.prisma.task.update({
        where: { id: req.params.id },
        data: result.data
    });
    res.json(updated);
});
router.delete('/:id', async (req, res) => {
    const task = await prisma_1.prisma.task.findUnique({ where: { id: req.params.id } });
    if (!task) {
        return res.status(404).json({ error: 'Tarefa não encontrada' });
    }
    if (task.userId !== req.user.id && req.user.role !== 'ADMIN') {
        return res.status(403).json({ error: 'Acesso negado' });
    }
    await prisma_1.prisma.task.delete({ where: { id: req.params.id } });
    res.status(204).send();
});
exports.default = router;
