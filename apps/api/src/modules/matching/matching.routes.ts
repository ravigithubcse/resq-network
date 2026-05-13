import { Router } from 'express';
import { triggerMatching } from './matching.controller';
import { authenticate } from '../../middleware/auth';
const router = Router();
router.post('/trigger', authenticate, triggerMatching);
export default router;
