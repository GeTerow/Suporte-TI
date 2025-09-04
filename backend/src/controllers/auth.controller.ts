import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import db from '../db.js'; 

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  throw new Error('FATAL_ERROR: JWT_SECRET não está definido nas variáveis de ambiente.');
}


export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: 'Usuário e senha são obrigatórios.' });
    }

    // Procura o usuário no banco de dados pelo username
    const queryResult = await db.query(
      'SELECT id, username, name, email, role, password_hash, avatar_url FROM users WHERE username = $1',
      [username]
    );

    const user = queryResult.rows[0];

    if (!user) {
      return res.status(401).json({ message: 'Credenciais inválidas.' });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password_hash);

    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Credenciais inválidas.' });
    }
    const tokenPayload = {
      id: user.id,
      username: user.username,
      name: user.name,
      role: user.role,
      email: user.email,
      avatarUrl: user.avatar_url,
    };
    
    const token = jwt.sign(tokenPayload, JWT_SECRET, { expiresIn: '8h' });

    res.status(200).json({ token, user: tokenPayload });
  } catch (error) {
    next(error);
  }
};