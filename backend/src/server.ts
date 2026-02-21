// src/server.ts
// Server startup entry point

import { createApp } from './app';
import { initConfig, config } from './config/env';
import { initializeDatabase } from './config/database';

async function startServer(): Promise<void> {
  try {
    // Initialize configuration
    initConfig();

    // Initialize database connection
    await initializeDatabase();

    // Create Express app
    const app = createApp();

    // Start server
    const server = app.listen(config.server.port, () => {
      console.log(`[Server] LectaNotes AI Backend listening on port ${config.server.port}`);
      console.log(`[Server] Environment: ${config.server.nodeEnv}`);
    });

    // Graceful shutdown
    process.on('SIGTERM', async () => {
      console.log('[Server] SIGTERM signal received: closing HTTP server');
      server.close(() => {
        console.log('[Server] HTTP server closed');
        process.exit(0);
      });
    });

    process.on('SIGINT', async () => {
      console.log('[Server] SIGINT signal received: closing HTTP server');
      server.close(() => {
        console.log('[Server] HTTP server closed');
        process.exit(0);
      });
    });
  } catch (error) {
    console.error('[Server] Failed to start:', error);
    process.exit(1);
  }
}

// Only start if this is the main module
if (require.main === module) {
  startServer();
}

export default startServer;
