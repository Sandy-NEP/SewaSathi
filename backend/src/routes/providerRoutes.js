import { Router } from 'express';
import { ProviderController } from '../controllers/providerController.js';
import { authenticate, optionalAuthenticate } from '../middleware/authMiddleware.js';
import { requireProvider } from '../middleware/providerMiddleware.js';
import { applyProviderValidator } from '../validators/userValidator.js';
import { validateRequest } from '../middleware/validationMiddleware.js';

const router = Router();

router.post('/apply', authenticate, applyProviderValidator, validateRequest, ProviderController.apply);
router.get('/me', authenticate, requireProvider, ProviderController.getMyProfile);
router.patch('/me', authenticate, requireProvider, ProviderController.updateMyProfile);
router.get('/stats/:id', ProviderController.getProviderStats);
router.get('/', optionalAuthenticate, ProviderController.searchProviders);
router.get('/:id', optionalAuthenticate, ProviderController.getProviderById);

export default router;
