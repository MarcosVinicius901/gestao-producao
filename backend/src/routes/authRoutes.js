import { Router } from 'express';
import { authController } from '../controllers/authController.js';
import { requireAuth } from '../middlewares/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

router.post('/register', asyncHandler(authController.register));
router.post('/login', asyncHandler(authController.login));
router.post('/forgot', asyncHandler(authController.forgot));
router.post('/verify-code', asyncHandler(authController.verifyCode));
router.post('/reset', asyncHandler(authController.reset));

router.get('/me', requireAuth, asyncHandler(authController.me));
router.put('/me', requireAuth, asyncHandler(authController.updateMe));
router.delete('/me', requireAuth, asyncHandler(authController.deleteMe));
router.post('/change-password', requireAuth, asyncHandler(authController.changePassword));

export default router;
