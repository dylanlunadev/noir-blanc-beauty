import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
export type AuthRequest = Request & {
    user?: {
        id: string;
        role: 'ADMIN' | 'CUSTOMER';
    };
};
export function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
    const token = req.headers.authorization?.replace(/^Bearer /, '');
    if (!token)
        return res.status(401).json({ message: 'Inicia sesión para continuar' });
    try {
        req.user = jwt.verify(token, process.env.JWT_SECRET || 'dev-only-secret') as any;
        next();
    }
    catch {
        return res.status(401).json({ message: 'Sesión no válida' });
    }
}
export function requireAdmin(req: AuthRequest, res: Response, next: NextFunction) {
    if (req.user?.role !== 'ADMIN')
        return res.status(403).json({ message: 'Acceso exclusivo para administradores' });
    next();
}

