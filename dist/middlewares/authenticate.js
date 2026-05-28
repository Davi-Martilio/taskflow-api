"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authenticate = authenticate;
const auth_1 = require("../lib/auth");
function authenticate(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Token não fornecido' });
    }
    const token = authHeader.substring(7);
    const payload = (0, auth_1.verifyToken)(token);
    if (!payload) {
        return res.status(401).json({ error: 'Token inválido ou expirado' });
    }
    req.user = payload;
    next();
}
