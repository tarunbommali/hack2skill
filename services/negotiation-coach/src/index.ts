/**
 * Negotiation Coach Service Entry Point
 */

import app from './app';
import { config } from './config/index';

async function startServer() {
  try {
    // Start HTTP server
    const server = app.listen(config.port, () => {
      console.log(`[Server] Negotiation Coach Service running on port ${config.port}`);
      console.log(`[Server] Environment: ${config.nodeEnv}`);
      console.log(`[Server] Features: AI negotiation strategies, cultural adaptation, multilingual support`);
    });

    // Graceful shutdown
    const shutdown = async (signal: string) => {
      console.log(`[Server] Received ${signal}, shutting down gracefully`);
      
      server.close(() => {
        console.log('[Server] Negotiation Coach Service shut down successfully');
        process.exit(0);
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