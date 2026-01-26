/**
 * Configuration for Alert Service
 */

// Validation helpers
const validateRequiredEnvVar = (name: string, value: string | undefined): string => {
  if (!value && process.env.NODE_ENV === 'production') {
    throw new Error(`Required environment variable ${name} is not set`);
  }
  return value || '';
};

const parseIntWithDefault = (value: string | undefined, defaultValue: number): number => {
  const parsed = parseInt(value || '');
  return isNaN(parsed) ? defaultValue : parsed;
};

export const config = {
  port: parseIntWithDefault(process.env.PORT, 3005),
  nodeEnv: process.env.NODE_ENV || 'development',
  
  // Database configuration (MongoDB for alert persistence)
  mongodb: {
    uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/mandi-platform-alerts',
    options: {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    }
  },
  
  // Alert processing configuration
  alerts: {
    batchSize: parseIntWithDefault(process.env.ALERT_BATCH_SIZE, 500), // Increased for better throughput
    processingInterval: parseIntWithDefault(process.env.ALERT_PROCESSING_INTERVAL, 30000), // 30 seconds for faster processing
    maxRetries: parseIntWithDefault(process.env.ALERT_MAX_RETRIES, 3),
    retryDelay: parseIntWithDefault(process.env.ALERT_RETRY_DELAY, 5000),
    urgentProcessingInterval: parseIntWithDefault(process.env.URGENT_ALERT_INTERVAL, 5000) // 5 seconds for urgent alerts
  },
  
  // SMS configuration (Twilio)
  sms: {
    accountSid: validateRequiredEnvVar('TWILIO_ACCOUNT_SID', process.env.TWILIO_ACCOUNT_SID),
    authToken: validateRequiredEnvVar('TWILIO_AUTH_TOKEN', process.env.TWILIO_AUTH_TOKEN),
    fromNumber: validateRequiredEnvVar('TWILIO_FROM_NUMBER', process.env.TWILIO_FROM_NUMBER),
    enabled: process.env.SMS_ENABLED === 'true'
  },
  
  // Email configuration
  email: {
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: parseIntWithDefault(process.env.EMAIL_PORT, 587),
    secure: process.env.EMAIL_SECURE === 'true',
    user: validateRequiredEnvVar('EMAIL_USER', process.env.EMAIL_USER),
    password: validateRequiredEnvVar('EMAIL_PASSWORD', process.env.EMAIL_PASSWORD),
    enabled: process.env.EMAIL_ENABLED === 'true'
  },
  
  // Push notification configuration
  push: {
    fcmServerKey: validateRequiredEnvVar('FCM_SERVER_KEY', process.env.FCM_SERVER_KEY),
    enabled: process.env.PUSH_ENABLED === 'true'
  },
  
  // Rate limiting (more conservative for alert service)
  rateLimit: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: parseIntWithDefault(process.env.RATE_LIMIT_MAX, 100), // Reduced from 1000
    alertCreationMax: parseIntWithDefault(process.env.ALERT_CREATION_LIMIT, 20) // Specific limit for alert creation
  },
  
  // Security configuration
  security: {
    encryptionKey: validateRequiredEnvVar('ALERT_ENCRYPTION_KEY', process.env.ALERT_ENCRYPTION_KEY),
    maxAlertSize: parseIntWithDefault(process.env.MAX_ALERT_SIZE, 1000), // Max characters in alert message
    allowedOrigins: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000']
  }
} as const;