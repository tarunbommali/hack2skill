/**
 * Alert Service Entry Point
 * Validates: Requirements 8.1, 8.2, 8.3, 8.4, 8.5
 */

import app from './app';
import { config } from './config/index';

const PORT = config.port;

// Graceful shutdown handling
const gracefulShutdown = (signal: string) => {
  console.log(`\n${signal} received. Starting graceful shutdown...`);
  
  server.close(() => {
    console.log('HTTP server closed.');
    process.exit(0);
  });
  
  // Force close after 10 seconds
  setTimeout(() => {
    console.error('Could not close connections in time, forcefully shutting down');
    process.exit(1);
  }, 10000);
};

// Start server
const server = app.listen(PORT, () => {
  console.log(`🚨 Alert Service running on port ${PORT}`);
  console.log(`📊 Environment: ${config.nodeEnv}`);
  console.log(`🔔 SMS enabled: ${config.sms.enabled}`);
  console.log(`📧 Email enabled: ${config.email.enabled}`);
  console.log(`📱 Push enabled: ${config.push.enabled}`);
  console.log(`⏰ Processing interval: ${config.alerts.processingInterval}ms`);
});

// Handle graceful shutdown
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

export default server;