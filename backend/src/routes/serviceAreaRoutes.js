import { Router } from 'express';
import { ServiceAreaController } from '../controllers/serviceAreaController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { requireProvider } from '../middleware/providerMiddleware.js';

const router = Router();

router.get('/my-areas', authenticate, requireProvider, ServiceAreaController.getMyServiceAreas);
router.put('/my-areas', authenticate, requireProvider, ServiceAreaController.updateServiceAreas);
router.get('/provider/:providerId', ServiceAreaController.getProviderServiceAreas);

export default router;
