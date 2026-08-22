import { Router } from 'express';
import { UploadController, uploadMiddleware } from '../controllers/uploadController.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/image', authenticate, uploadMiddleware.single('image'), UploadController.uploadImage);
router.post('/document', authenticate, uploadMiddleware.single('document'), UploadController.uploadDocument);
router.post('/signed-url', authenticate, UploadController.getSignedUrl);
router.get('/view/*', UploadController.viewFile);

export default router;
