import { Router } from 'express';
import { AvailabilityController } from '../controllers/availabilityController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { requireProvider } from '../middleware/providerMiddleware.js';

const router = Router();

router.get('/my-availability', authenticate, requireProvider, AvailabilityController.getMyAvailability);
router.put('/my-availability', authenticate, requireProvider, AvailabilityController.updateAvailability);
router.get('/provider/:providerId', AvailabilityController.getProviderAvailability);

export default router;
