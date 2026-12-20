import { Router } from 'express';
import { syncController } from '../controllers/syncController.js';
import { requireAuth } from '../middlewares/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

router.use(requireAuth);
router.post('/push', asyncHandler(syncController.push));
router.get('/pull', asyncHandler(syncController.pull));

export default router;
