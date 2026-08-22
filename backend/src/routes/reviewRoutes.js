import { Router } from 'express';
import { ReviewController } from '../controllers/reviewController.js';
import { authenticate, optionalAuthenticate } from '../middleware/authMiddleware.js';
import { createReviewValidator } from '../validators/userValidator.js';
import { validateRequest } from '../middleware/validationMiddleware.js';

const router = Router();

router.post('/', authenticate, createReviewValidator, validateRequest, ReviewController.createReview);
router.get('/my-reviews', authenticate, ReviewController.getMyReviews);
router.get('/provider/:providerId', optionalAuthenticate, ReviewController.getProviderReviews);
router.patch('/:id', authenticate, ReviewController.updateReview);

export default router;
