import { Router } from 'express';
import { UserController } from '../controllers/userController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { updateProfileValidator } from '../validators/userValidator.js';
import { validateRequest } from '../middleware/validationMiddleware.js';

const router = Router();

router.get('/me', authenticate, UserController.getProfile);
router.patch('/me', authenticate, updateProfileValidator, validateRequest, UserController.updateProfile);

export default router;
