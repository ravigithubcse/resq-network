import { Request, Response } from 'express';
import { findMatchesForNeed } from './matching.service';
export const triggerMatching = async (req: any, res: Response) => {
  try { const result = await findMatchesForNeed(req.body.needId); res.json(result); }
  catch (error) { res.status(500).json({ error: 'Failed to generate matches' }); }
};
