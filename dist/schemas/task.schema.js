"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateTaskSchema = exports.createTaskSchema = void 0;
const zod_1 = require("zod");
exports.createTaskSchema = zod_1.z.object({
    title: zod_1.z.string().min(3, 'Título deve ter pelo menos 3 caracteres'),
    description: zod_1.z.string().optional(),
    priority: zod_1.z.enum(['LOW', 'MEDIUM', 'HIGH']).optional().default('MEDIUM'),
    status: zod_1.z.enum(['PENDING', 'IN_PROGRESS', 'DONE', 'CANCELLED']).optional().default('PENDING'),
    dueDate: zod_1.z.string().optional(),
    projectId: zod_1.z.string().optional(),
});
exports.updateTaskSchema = zod_1.z.object({
    title: zod_1.z.string().min(3).optional(),
    description: zod_1.z.string().optional(),
    priority: zod_1.z.enum(['LOW', 'MEDIUM', 'HIGH']).optional(),
    status: zod_1.z.enum(['PENDING', 'IN_PROGRESS', 'DONE', 'CANCELLED']).optional(),
    dueDate: zod_1.z.string().optional(),
});
