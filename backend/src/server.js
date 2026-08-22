import app from './app.js';
import { env } from './config/env.js';
import { initDb } from './config/database.js';
import { logger } from './utils/logger.js';

const startServer = async () => {
  try {
    // Initialize Database
    await initDb();

    // Start Express Server
    const server = app.listen(env.PORT, () => {
      logger.info(`====================================================`);
      logger.info(` SewaSathi Backend Server Running`);
      logger.info(` Environment: ${env.NODE_ENV}`);
      logger.info(` Port:        ${env.PORT}`);
      logger.info(` API URL:     http://localhost:${env.PORT}/api`);
      logger.info(` Health:      http://localhost:${env.PORT}/api/health`);
      logger.info(`====================================================`);
    });

    // Graceful shutdown
    const handleShutdown = () => {
      logger.info('Shutting down SewaSathi backend server gracefully...');
      server.close(() => {
        logger.info('Server closed.');
        process.exit(0);
      });
    };

    process.on('SIGTERM', handleShutdown);
    process.on('SIGINT', handleShutdown);
  } catch (error) {
    logger.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

startServer();
