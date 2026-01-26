/**
 * Price Intelligence Service Entry Point
 */

import app from './app';
import { PriceService } from './services/priceService';
import { config } from './config/index';

const priceService = new PriceService();

async function startServer() {
  try {
    // Initialize services
    await priceService.initialize();
    console.log('[Server] Price service initialized');

    // Start HTTP server
    const server = app.listen(config.port, () => {
      console.log(`[Server] Price Intelligence Service running on port ${config.port}`);
      console.log(`[Server] Environment: ${config.nodeEnv}`);
    });

    // Graceful shutdown
    const shutdown = async (signal: string) => {
      console.log(`[Server] Received ${signal}, shutting down gracefully`);
      
      server.close(async () => {
        try {
          await priceService.shutdown();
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