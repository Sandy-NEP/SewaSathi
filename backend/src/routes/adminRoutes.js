import { Router } from 'express';
import { AdminController } from '../controllers/adminController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { requireAdmin } from '../middleware/adminMiddleware.js';

const router = Router();

// Protect all admin routes with authentication and admin role enforcement
router.use(authenticate, requireAdmin);

router.get('/dashboard', AdminController.getDashboardStats);
router.get('/users', AdminController.getUsers);
router.patch('/users/:id/role', AdminController.updateUserRole);
router.get('/providers', AdminController.getProviders);
router.get('/providers/pending', AdminController.getPendingProviders);
router.patch('/providers/:id/approve', AdminController.approveProvider);
router.patch('/providers/:id/reject', AdminController.rejectProvider);
router.patch('/providers/:id/suspend', AdminController.suspendProvider);
router.get('/documents', AdminController.getDocuments);
router.get('/bookings', AdminController.getBookings);
router.get('/reviews', AdminController.getReviews);
router.delete('/reviews/:id', AdminController.deleteReview);
router.post('/categories', AdminController.manageCategory);
router.patch('/categories/:id', AdminController.manageCategory);

export default router;
