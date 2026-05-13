import { Request, Response } from 'express';
import { body } from 'express-validator';
import { createUser, findUserByEmail, comparePassword, generateTokens } from './auth.service';
import { validate } from '../../middleware/validate';
export const registerValidation = [body('email').isEmail().normalizeEmail(), body('password').isLength({ min: 8 }), body('displayName').trim().isLength({ min: 2 }), validate];
export const loginValidation = [body('email').isEmail().normalizeEmail(), body('password').exists(), validate];
export const register = async (req: Request, res: Response) => {
  try {
    const { email, password, displayName, phone } = req.body;
    if (await findUserByEmail(email)) return res.status(409).json({ error: 'Email already registered' });
    const user = await createUser(email, password, displayName, phone);
    const tokens = generateTokens(user.id, user.email);
    res.status(201).json({ user: { id: user.id, email: user.email, displayName: user.display_name, reputationScore: user.reputation_score }, ...tokens });
  } catch (error) { res.status(500).json({ error: 'Registration failed' }); }
};
export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    const user = await findUserByEmail(email);
    if (!user || !await comparePassword(password, user.password_hash)) return res.status(401).json({ error: 'Invalid credentials' });
    const tokens = generateTokens(user.id, user.email);
    res.json({ user: { id: user.id, email: user.email, displayName: user.display_name, reputationScore: user.reputation_score }, ...tokens });
  } catch (error) { res.status(500).json({ error: 'Login failed' }); }
};
export const me = async (req: any, res: Response) => {
  try {
    const user = await findUserByEmail(req.user.email);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ id: user.id, email: user.email, displayName: user.display_name, reputationScore: user.reputation_score });
  } catch (error) { res.status(500).json({ error: 'Failed to fetch user' }); }
};
