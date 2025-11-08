import { Router } from 'express';
import { AuthController } from '../controllers/AuthController';
import { authRateLimiter, registerRateLimiter } from '../middleware/authRateLimit';
import { authenticateToken } from '../middleware/auth';

const router = Router();
const authController = new AuthController();

router.post('/register', registerRateLimiter, authController.register);
router.post('/login', authRateLimiter, authController.login);
router.post('/logout', authenticateToken, authController.logout);
router.post('/forgot-password', authRateLimiter, authController.forgotPassword);
router.post('/reset-password', authRateLimiter, authController.resetPassword);
router.post('/refresh-token', authController.refreshToken);

export default router;