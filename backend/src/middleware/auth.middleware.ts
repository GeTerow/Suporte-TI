import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
    throw new Error('FATAL_ERROR: JWT_SECRET não está definido nas variáveis de ambiente.');
}

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    username: string;
    name: string;
    role: string;
    email: string;
    avatarUrl?: string;
    permissions: string[];
  };
}

export const protect = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Não autorizado, token não fornecido.' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded as AuthenticatedRequest['user'];
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Não autorizado, token inválido.' });
  }
};

export const admin = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  if (req.user && req.user.role === 'Administrador') {
    next();
  } else {
    res.status(403).json({ message: 'Acesso negado. Rota somente para administradores.' });
  }
};