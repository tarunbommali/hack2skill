/**
 * Language Processing Service Entry Point
 */

import fs from 'fs';
import app from './app';
import { config } from './config/index';
import { connectDatabase } from './database/index';

async function startServer() {
  try {
    // Connect to Database
    await connectDatabase();
    // Ensure temp directory exists
    if (!fs.existsSync(config.upload.tempDir)) {
      fs.mkdirSync(config.upload.tempDir, { recursive: true });
      console.log(`[Server] Created temp directory: ${config.upload.tempDir}`);
    }

    // Start HTTP server
    const server = app.listen(config.port, () => {
      console.log(`[Server] Language Processing Service running on port ${config.port}`);
      console.log(`[Server] Environment: ${config.nodeEnv}`);
      console.log(`[Server] Supported languages: hindi, telugu, tamil, marathi, gujarati, english`);

      // Log service configuration
      const enabledServices = [];
      if (config.speechToText.azure.enabled) enabledServices.push('Azure STT');
      if (config.speechToText.google.enabled) enabledServices.push('Google STT');
      if (config.speechToText.mock.enabled) enabledServices.push('Mock STT');
      if (config.textToSpeech.azure.enabled) enabledServices.push('Azure TTS');
      if (config.textToSpeech.google.enabled) enabledServices.push('Google TTS');
      if (config.textToSpeech.mock.enabled) enabledServices.push('Mock TTS');

      console.log(`[Server] Enabled services: ${enabledServices.join(', ')}`);
    });

    // Graceful shutdown
    const shutdown = async (signal: string) => {
      console.log(`[Server] Received ${signal}, shutting down gracefully`);

      server.close(() => {
        try {
          // Clean up temp files
          if (fs.existsSync(config.upload.tempDir)) {
            const files = fs.readdirSync(config.upload.tempDir);
            for (const file of files) {
              fs.unlinkSync(`${config.upload.tempDir}/${file}`);
            }
            console.log('[Server] Cleaned up temporary files');
          }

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