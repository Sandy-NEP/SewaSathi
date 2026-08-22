import { logger } from '../utils/logger.js';
import { sendError, sendNotFound } from '../utils/response.js';
import { env } from '../config/env.js';

export const notFoundHandler = (req, res, next) => {
  return sendNotFound(res, `Route ${req.method} ${req.originalUrl} not found`);
};

export const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || err.status || 500;

  logger.error('Exception caught:', {
    message: err.message,
    statusCode,
    stack: env.NODE_ENV === 'development' ? err.stack : undefined,
    path: req.originalUrl,
    method: req.method,
  });

  // Return client-facing messages for 4xx errors or explicit operational errors
  const message = (statusCode < 500 || err.isOperational || env.NODE_ENV === 'development')
    ? (err.message || 'An error occurred.')
    : 'An internal server error occurred. Please try again later.';

  return sendError(res, message, statusCode, err.errors || []);
};

