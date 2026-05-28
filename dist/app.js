"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createApp = createApp;
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const auth_1 = __importDefault(require("./routes/auth"));
const projects_1 = __importDefault(require("./routes/projects"));
const tasks_1 = __importDefault(require("./routes/tasks"));
const admin_1 = __importDefault(require("./routes/admin"));
function createApp() {
    const app = (0, express_1.default)();
    app.use((0, cors_1.default)());
    app.use(express_1.default.json());
    app.use('/auth', auth_1.default);
    app.use('/projects', projects_1.default);
    app.use('/tasks', tasks_1.default);
    app.use('/admin', admin_1.default);
    app.get('/health', (req, res) => {
        res.json({ status: 'OK', timestamp: new Date().toISOString() });
    });
    app.use((req, res) => {
        res.status(404).json({ error: 'Rota não encontrada' });
    });
    app.use((err, req, res, next) => {
        console.error(err);
        res.status(500).json({ error: 'Erro interno do servidor' });
    });
    return app;
}
