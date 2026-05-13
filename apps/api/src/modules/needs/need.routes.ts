import { Router } from 'express';
import { create, getNearby, createNeedValidation } from './need.controller';
import { authenticate } from '../../middleware/auth';
const router = Router();
router.post('/', authenticate, createNeedValidation, create);
router.get('/nearby', getNearby);
export default router;
