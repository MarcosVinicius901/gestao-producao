import { Router } from 'express';
import { query } from '../config/database.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import company from './company.js';
import authRoutes from './authRoutes.js';
import syncRoutes from './syncRoutes.js';
import { STRINGS } from '../constants/strings.js';

const router = Router();

router.get('/ready', asyncHandler(async (_req, res) => {
  await query('SELECT revision FROM company_state LIMIT 0');
  res.json({ ok: true });
}));
router.get('/health', (_req, res) => res.json({ ok: true, message: STRINGS.apiRunning, time: Date.now() }));
router.use('/company', company);
router.use('/auth', authRoutes);
router.use('/sync', syncRoutes);

export default router;
