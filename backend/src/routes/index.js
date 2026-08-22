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
import { getSupabase } from '../config/database.js';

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
apiRouter.get('/health', async (req, res) => {
  let dbStatus = 'unknown';
  try {
    const supabase = getSupabase();
    const { error } = await supabase.from('users').select('count').limit(1);
    dbStatus = error ? `error: ${error.message}` : 'connected';
  } catch (err) {
    dbStatus = `error: ${err.message}`;
  }

  let host = 'NOT SET';
  if (process.env.SUPABASE_URL) {
    try {
      host = new URL(process.env.SUPABASE_URL).hostname;
    } catch {
      host = 'INVALID_URL';
    }
  }

  res.json({
    success: true,
    message: 'SewaSathi API is operational',
    database: dbStatus,
    env_status: {
      SUPABASE_URL_configured: Boolean(process.env.SUPABASE_URL),
      SUPABASE_HOST: host,
      SUPABASE_ANON_KEY_configured: Boolean(process.env.SUPABASE_ANON_KEY),
      SUPABASE_SERVICE_ROLE_KEY_configured: Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY),
      JWT_SECRET_configured: Boolean(process.env.JWT_SECRET),
      NODE_ENV: process.env.NODE_ENV || 'development',
    },
    timestamp: new Date().toISOString(),
  });
});

export default apiRouter;
