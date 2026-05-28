"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const prisma_1 = require("../lib/prisma");
const authenticate_1 = require("../middlewares/authenticate");
const authorize_1 = require("../middlewares/authorize");
const router = (0, express_1.Router)();
router.use(authenticate_1.authenticate);
router.use(authorize_1.requireAdmin);
router.get('/users', async (req, res) => {
    const users = await prisma_1.prisma.user.findMany({
        select: { id: true, name: true, email: true, role: true, createdAt: true }
    });
    res.json(users);
});
router.get('/stats', async (req, res) => {
    const [totalUsers, totalProjects, totalTasks] = await Promise.all([
        prisma_1.prisma.user.count(),
        prisma_1.prisma.project.count(),
        prisma_1.prisma.task.count(),
    ]);
    res.json({ totalUsers, totalProjects, totalTasks });
});
exports.default = router;
