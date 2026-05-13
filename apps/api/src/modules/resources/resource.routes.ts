import { Router } from 'express';
import { create, getNearby, createResourceValidation } from './resource.controller';
import { authenticate } from '../../middleware/auth';
const router = Router();
router.post('/', authenticate, createResourceValidation, create);
router.get('/nearby', getNearby);
export default router;
