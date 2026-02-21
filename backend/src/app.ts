// src/app.ts
// Express application setup

import express, { Express, Request, Response } from 'express';
import { loggingMiddleware } from './middleware/logging';
import { errorHandler } from './middleware/errorHandler';
import { authMiddleware } from './middleware/auth';
import authRoutes from './routes/auth';
import lecturesRoutes from './routes/lectures';

export function createApp(): Express {
  const app = express();

  // Middleware
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  app.use(loggingMiddleware);

  // Routes
  app.get('/health', (req: Request, res: Response): void => {
    res.status(200).json({
      status: 'ok',
      timestamp: new Date().toISOString(),
    });
  });

  // Public routes
  app.use('/api/v1/auth', authRoutes);

  // Protected routes
  app.use('/api/v1/lectures', authMiddleware, lecturesRoutes);

  // 404 handler
  app.use((req: Request, res: Response): void => {
    res.status(404).json({
      code: 'NOT_FOUND',
      message: `Route ${req.method} ${req.path} not found`,
      statusCode: 404,
    });
  });

  // Error handler (must be last)
  app.use(errorHandler);

  return app;
}

export default createApp;
