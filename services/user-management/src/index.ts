/**
 * User Management Service Entry Point
 */

import mongoose from 'mongoose';
import app from './app';
import { config } from './config/index';

async function connectDatabase() {
  try {
    await mongoose.connect(config.mongodb.uri, config.mongodb.options);
    console.log('[Database] Connected to MongoDB');
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.warn('[Database] MongoDB not available - running without database:', errorMessage);
    // Don't throw - allow service to run without MongoDB
  }
}

async function startServer() {
  try {
    // Connect to database
    await connectDatabase();

    // Start HTTP server
    const server = app.listen(config.port, () => {
      console.log(`[Server] User Management Service running on port ${config.port}`);
      console.log(`[Server] Environment: ${config.nodeEnv}`);
    });

    // Graceful shutdown
    const shutdown = async (signal: string) => {
      console.log(`[Server] Received ${signal}, shutting down gracefully`);
      
      server.close(async () => {
        try {
          await mongoose.connection.close();
          console.log('[Database] MongoDB connection closed');
          console.log('[Server] Services shut down successfully');
          process.exit(0);
        } catch (error) {
          console.error('[Server] Error during shutdown:', error);
          process.exit(1);
        }
      });
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));

  } catch (error) {
    console.error('[Server] Failed to start server:', error);
    process.exit(1);
  }
}

startServer();