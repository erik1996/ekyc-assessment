import cors from 'cors';
import express, { Request, Response } from 'express';
import config from './config';
import { closeDatabase, initializeDatabase } from './config/database';
import { errorHandler } from './middleware/errorHandler';
import { requestContextMiddleware } from './middleware/requestContext';
import authRoutes from './routes/auth.routes';
import onboardingRoutes from './routes/onboarding.routes';
import userRoutes from './routes/user.routes';
import verificationRoutes from './routes/verification.routes';
import { getLogger } from './utils/logger';

// Create Express app
const app = express();

// Get logger
const log = getLogger();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(requestContextMiddleware);

// Health check endpoint
app.get('/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
});

// API routes
app.use('/v1/auth', authRoutes);
app.use('/v1/onboarding', onboardingRoutes);
app.use('/v1/verification', verificationRoutes);
app.use('/v1', userRoutes);

// Error handler middleware (must be last)
app.use(errorHandler);

// Start server
const startServer = async (): Promise<void> => {
  try {
    // Initialize database connection
    log.info('Initializing database connection...');
    await initializeDatabase();
    log.info('Database connection established');

    // Start HTTP server
    app.listen(config.port, () => {
      log.info({ port: config.port, env: config.nodeEnv }, 'Server started successfully');
    });
  } catch (error) {
    log.error({ error }, 'Failed to start server');
    process.exit(1);
  }
};

// Graceful shutdown
const shutdown = async (): Promise<void> => {
  log.info('Shutting down server...');
  try {
    await closeDatabase();
    log.info('Server shut down gracefully');
    process.exit(0);
  } catch (error) {
    log.error({ error }, 'Error during shutdown');
    process.exit(1);
  }
};

// Handle shutdown signals
process.on('SIGTERM', () => {
  void shutdown();
});
process.on('SIGINT', () => {
  void shutdown();
});

// Start the server
void startServer();
