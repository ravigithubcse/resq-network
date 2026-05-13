import { Request, Response } from 'express';
import { body } from 'express-validator';
import { createNeed, findNearbyNeeds } from './need.service';
import { validate } from '../../middleware/validate';
export const createNeedValidation = [body('title').trim().isLength({ min: 3 }), body('category').isIn(['shelter', 'medical', 'food', 'power', 'transport', 'water', 'clothing', 'other']), body('urgency').optional().isIn(['low', 'medium', 'high', 'critical']), body('latitude').isFloat({ min: -90, max: 90 }), body('longitude').isFloat({ min: -180, max: 180 }), validate];
export const create = async (req: any, res: Response) => { try { const need = await createNeed({ ...req.body, userId: req.user.id }); res.status(201).json(need); } catch (error) { res.status(500).json({ error: 'Failed to create need' }); } };
export const getNearby = async (req: Request, res: Response) => { try { const { lat, lng, category, radius } = req.query; const needs = await findNearbyNeeds(parseFloat(lat as string), parseFloat(lng as string), category as string, radius ? parseInt(radius as string) : 5000); res.json({ needs, count: needs.length }); } catch (error) { res.status(500).json({ error: 'Failed to fetch needs' }); } };
