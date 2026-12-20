import { Router } from 'express';
import authRoutes from './authRoutes.js';
import syncRoutes from './syncRoutes.js';
import { STRINGS } from '../constants/strings.js';

const router = Router();

router.get('/health', (_req, res) => res.json({ ok: true, message: STRINGS.apiRunning, time: Date.now() }));
router.use('/auth', authRoutes);
router.use('/sync', syncRoutes);

export default router;
