"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const prisma_1 = require("../lib/prisma");
const auth_1 = require("../lib/auth");
const user_schema_1 = require("../schemas/user.schema");
const authenticate_1 = require("../middlewares/authenticate");
const router = (0, express_1.Router)();
router.post('/register', async (req, res) => {
    const result = user_schema_1.registerSchema.safeParse(req.body);
    if (!result.success) {
        return res.status(422).json({ error: result.errors });
    }
    const { name, email, password } = result.data;
    const existingUser = await prisma_1.prisma.user.findUnique({ where: { email } });
    if (existingUser) {
        return res.status(400).json({ error: 'Email já cadastrado' });
    }
    const hashedPassword = await (0, auth_1.hashPassword)(password);
    const user = await prisma_1.prisma.user.create({
        data: { name, email, password: hashedPassword },
        select: { id: true, name: true, email: true, role: true, createdAt: true }
    });
    const token = (0, auth_1.generateToken)({ id: user.id, email: user.email, role: user.role });
    res.status(201).json({ user, token });
});
router.post('/login', async (req, res) => {
    const result = user_schema_1.loginSchema.safeParse(req.body);
    if (!result.success) {
        return res.status(422).json({ error: result.errors });
    }
    const { email, password } = result.data;
    const user = await prisma_1.prisma.user.findUnique({ where: { email } });
    if (!user) {
        return res.status(401).json({ error: 'Credenciais inválidas' });
    }
    const validPassword = await (0, auth_1.verifyPassword)(password, user.password);
    if (!validPassword) {
        return res.status(401).json({ error: 'Credenciais inválidas' });
    }
    const token = (0, auth_1.generateToken)({ id: user.id, email: user.email, role: user.role });
    const { password: _, ...userWithoutPassword } = user;
    res.json({ user: userWithoutPassword, token });
});
router.get('/me', authenticate_1.authenticate, async (req, res) => {
    const user = await prisma_1.prisma.user.findUnique({
        where: { id: req.user.id },
        select: { id: true, name: true, email: true, role: true, createdAt: true }
    });
    if (!user) {
        return res.status(404).json({ error: 'Usuário não encontrado' });
    }
    res.json(user);
});
exports.default = router;
