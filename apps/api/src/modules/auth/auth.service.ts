import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { pool } from '../../config/database';
const SALT_ROUNDS = 12;
export const hashPassword = async (password: string) => bcrypt.hash(password, SALT_ROUNDS);
export const comparePassword = async (password: string, hash: string) => bcrypt.compare(password, hash);
export const generateTokens = (userId: string, email: string) => ({
  accessToken: jwt.sign({ userId, email }, process.env.JWT_SECRET!, { expiresIn: '15m' }),
  refreshToken: jwt.sign({ userId }, process.env.REFRESH_SECRET!, { expiresIn: '7d' })
});
export const createUser = async (email: string, password: string, displayName: string, phone?: string) => {
  const passwordHash = await hashPassword(password);
  const result = await pool.query('INSERT INTO users (email, password_hash, display_name, phone, reputation_score) VALUES ($1, $2, $3, $4, $5) RETURNING *',
    [email, passwordHash, displayName, phone || null, 3.0]);
  return result.rows[0];
};
export const findUserByEmail = async (email: string) => {
  const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
  return result.rows[0] || null;
};
