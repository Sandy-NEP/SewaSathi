import { Router } from 'express';
import { VerificationController } from '../controllers/verificationController.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/documents', authenticate, VerificationController.uploadDocument);
router.get('/documents', authenticate, VerificationController.getMyDocuments);
router.get('/status', authenticate, VerificationController.getMyStatus);

export default router;
