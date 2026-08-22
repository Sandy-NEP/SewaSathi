import { Router } from 'express';
import { BookingController } from '../controllers/bookingController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { createBookingValidator, updateBookingStatusValidator } from '../validators/bookingValidator.js';
import { validateRequest } from '../middleware/validationMiddleware.js';

const router = Router();

router.post('/', authenticate, createBookingValidator, validateRequest, BookingController.createBooking);
router.get('/customer', authenticate, BookingController.getMyCustomerBookings);
router.get('/provider', authenticate, BookingController.getMyProviderBookings);
router.get('/check-active/:providerId', authenticate, BookingController.checkActiveBooking);
router.get('/:id', authenticate, BookingController.getBookingById);
router.patch('/:id/status', authenticate, updateBookingStatusValidator, validateRequest, BookingController.updateBookingStatus);
router.post('/:id/cancel', authenticate, BookingController.cancelBooking);
router.post('/:id/attachments', authenticate, BookingController.addAttachment);

export default router;
