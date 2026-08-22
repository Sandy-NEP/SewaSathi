import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import apiRouter from './routes/index.js';
import { notFoundHandler, errorHandler } from './middleware/errorMiddleware.js';
import { apiLimiter } from './middleware/rateLimitMiddleware.js';
import { env } from './config/env.js';

const app = express();

// Trust proxy for Vercel / reverse proxy edge environments
app.set('trust proxy', 1);

// Security headers
app.use(helmet({
  crossOriginResourcePolicy: false,
}));

// CORS Configuration (Permissive for same-origin, Vercel deployments, and configured CLIENT_URL)
app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (e.g. mobile apps, curl, server-to-server)
    if (!origin) return callback(null, true);

    if (
      origin.includes('localhost') ||
      origin.includes('127.0.0.1') ||
      origin.endsWith('.vercel.app') ||
      (env.CLIENT_URL && origin.startsWith(env.CLIENT_URL))
    ) {
      return callback(null, true);
    }

    // Default allow for seamless client communication
    return callback(null, true);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept'],
}));

// Request parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request logger in dev/staging
if (env.NODE_ENV !== 'test' && env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
}

// Global API rate limiting
app.use('/api', apiLimiter);

// Mount API routes on both /api (standard) and root / (for serverless function rewrite compatibility)
app.use('/api', apiRouter);
app.use('/', apiRouter);

// Root Welcome / Health fallback endpoint
app.get('/', (req, res) => {
  res.json({
    status: 'online',
    name: 'SewaSathi Local Service Booking Platform REST API',
    version: '1.0.0',
    documentation: '/api/health',
  });
});

// 404 & Global Error Handlers
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
