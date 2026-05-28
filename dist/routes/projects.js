"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const prisma_1 = require("../lib/prisma");
const authenticate_1 = require("../middlewares/authenticate");
const project_schema_1 = require("../schemas/project.schema");
const router = (0, express_1.Router)();
router.use(authenticate_1.authenticate);
router.post('/', async (req, res) => {
    const result = project_schema_1.createProjectSchema.safeParse(req.body);
    if (!result.success) {
        return res.status(422).json({ error: result.errors });
    }
    const project = await prisma_1.prisma.project.create({
        data: {
            ...result.data,
            userId: req.user.id,
        }
    });
    res.status(201).json(project);
});
router.get('/', async (req, res) => {
    const projects = await prisma_1.prisma.project.findMany({
        where: { userId: req.user.id },
        include: { tasks: true }
    });
    res.json(projects);
});
router.get('/:id', async (req, res) => {
    const project = await prisma_1.prisma.project.findUnique({
        where: { id: req.params.id },
        include: { tasks: true, user: { select: { id: true, name: true, email: true } } }
    });
    if (!project) {
        return res.status(404).json({ error: 'Projeto não encontrado' });
    }
    if (project.userId !== req.user.id && req.user.role !== 'ADMIN') {
        return res.status(403).json({ error: 'Acesso negado' });
    }
    res.json(project);
});
router.put('/:id', async (req, res) => {
    const result = project_schema_1.updateProjectSchema.safeParse(req.body);
    if (!result.success) {
        return res.status(422).json({ error: result.errors });
    }
    const project = await prisma_1.prisma.project.findUnique({ where: { id: req.params.id } });
    if (!project) {
        return res.status(404).json({ error: 'Projeto não encontrado' });
    }
    if (project.userId !== req.user.id && req.user.role !== 'ADMIN') {
        return res.status(403).json({ error: 'Acesso negado' });
    }
    const updated = await prisma_1.prisma.project.update({
        where: { id: req.params.id },
        data: result.data
    });
    res.json(updated);
});
router.delete('/:id', async (req, res) => {
    const project = await prisma_1.prisma.project.findUnique({ where: { id: req.params.id } });
    if (!project) {
        return res.status(404).json({ error: 'Projeto não encontrado' });
    }
    if (project.userId !== req.user.id && req.user.role !== 'ADMIN') {
        return res.status(403).json({ error: 'Acesso negado' });
    }
    await prisma_1.prisma.project.delete({ where: { id: req.params.id } });
    res.status(204).send();
});
exports.default = router;
