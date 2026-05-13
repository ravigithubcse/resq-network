import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { pool } from '../config/database';
export interface AuthRequest extends Request {
  user?: { id: string; email: string; verificationLevel: number };
}
export const authenticate = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) return res.status(401).json({ error: 'No token' });
    const token = authHeader.substring(7);
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
    const userResult = await pool.query('SELECT id, email, verification_level FROM users WHERE id = $1', [decoded.userId]);
    if (userResult.rows.length === 0) return res.status(401).json({ error: 'User not found' });
    req.user = { id: userResult.rows[0].id, email: userResult.rows[0].email, verificationLevel: userResult.rows[0].verification_level };
    next();
  } catch (error) { return res.status(401).json({ error: 'Invalid token' }); }
};
