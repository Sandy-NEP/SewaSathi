import { Router } from 'express';
import { AuthController } from '../controllers/authController.js';
import { registerValidator, loginValidator, updatePasswordValidator } from '../validators/authValidator.js';
import { validateRequest } from '../middleware/validationMiddleware.js';
import { authenticate, optionalAuthenticate } from '../middleware/authMiddleware.js';
import { authLimiter } from '../middleware/rateLimitMiddleware.js';

const router = Router();

router.get('/session', optionalAuthenticate, AuthController.checkSession);
router.post('/register', authLimiter, registerValidator, validateRequest, AuthController.register);
router.post('/login', authLimiter, loginValidator, validateRequest, AuthController.login);
router.post('/logout', optionalAuthenticate, AuthController.logout);
router.get('/me', authenticate, AuthController.getMe);
router.patch('/update-password', authenticate, updatePasswordValidator, validateRequest, AuthController.updatePassword);

export default router;
