import { Router } from 'express';
import authRoutes from './authRoutes.js';
import userRoutes from './userRoutes.js';
import providerRoutes from './providerRoutes.js';
import serviceRoutes from './serviceRoutes.js';
import availabilityRoutes from './availabilityRoutes.js';
import serviceAreaRoutes from './serviceAreaRoutes.js';
import bookingRoutes from './bookingRoutes.js';
import reviewRoutes from './reviewRoutes.js';
import verificationRoutes from './verificationRoutes.js';
import uploadRoutes from './uploadRoutes.js';
import notificationRoutes from './notificationRoutes.js';
import adminRoutes from './adminRoutes.js';

const apiRouter = Router();

apiRouter.use('/auth', authRoutes);
apiRouter.use('/users', userRoutes);
apiRouter.use('/providers', providerRoutes);
apiRouter.use('/services', serviceRoutes);
apiRouter.use('/availability', availabilityRoutes);
apiRouter.use('/service-areas', serviceAreaRoutes);
apiRouter.use('/bookings', bookingRoutes);
apiRouter.use('/reviews', reviewRoutes);
apiRouter.use('/verification', verificationRoutes);
apiRouter.use('/upload', uploadRoutes);
apiRouter.use('/notifications', notificationRoutes);
apiRouter.use('/admin', adminRoutes);

// Health check
apiRouter.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'SewaSathi API is operational and healthy',
    timestamp: new Date().toISOString(),
  });
});

export default apiRouter;
