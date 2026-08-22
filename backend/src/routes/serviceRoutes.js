import { Router } from 'express';
import { ServiceController } from '../controllers/serviceController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { requireProvider } from '../middleware/providerMiddleware.js';
import { createServiceValidator } from '../validators/userValidator.js';
import { validateRequest } from '../middleware/validationMiddleware.js';

const router = Router();

router.get('/categories', ServiceController.getCategories);
router.get('/my-services', authenticate, requireProvider, ServiceController.getMyServices);
router.get('/provider/:providerId', ServiceController.getProviderServices);
router.post('/', authenticate, requireProvider, createServiceValidator, validateRequest, ServiceController.createService);
router.patch('/:id', authenticate, requireProvider, ServiceController.updateService);
router.delete('/:id', authenticate, requireProvider, ServiceController.deleteService);

export default router;
