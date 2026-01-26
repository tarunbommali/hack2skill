import app from './app';
import { config } from './config/index';

// Environment validation
if (!config.port || config.port < 1 || config.port > 65535) {
  console.error('❌ Invalid port configuration');
  process.exit(1);
}

const server = app.listen(config.port, () => {
  console.log(`🚀 API Gateway running on port ${config.port}`);
  console.log(`📊 Environment: ${config.nodeEnv}`);
  console.log(`🔗 Health check: http://localhost:${config.port}/health`);
});

// Global error handlers
process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// Graceful shutdown with timeout
const gracefulShutdown = (signal: string) => {
  console.log(`${signal} received, shutting down gracefully`);
  
  const shutdownTimeout = setTimeout(() => {
    console.error('❌ Forced shutdown due to timeout');
    process.exit(1);
  }, 10000); // 10 second timeout
  
  server.close((err) => {
    clearTimeout(shutdownTimeout);
    if (err) {
      console.error('❌ Error during server shutdown:', err);
      process.exit(1);
    }
    console.log('✅ Process terminated gracefully');
    process.exit(0);
  });
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

export default server;