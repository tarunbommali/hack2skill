import dotenv from 'dotenv';

dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || '3000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  
  // JWT Configuration
  jwtSecret: process.env.JWT_SECRET || 'your-secret-key-change-in-production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '24h',
  
  // Redis Configuration
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379', 10),
    password: process.env.REDIS_PASSWORD,
    db: parseInt(process.env.REDIS_DB || '0', 10)
  },
  
  // Rate Limiting
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10), // 15 minutes
    max: parseInt(process.env.RATE_LIMIT_MAX || '100', 10) // limit each IP to 100 requests per windowMs
  },
  
  // Service URLs
  services: {
    priceIntelligence: process.env.PRICE_INTELLIGENCE_URL || 'http://localhost:3001',
    userManagement: process.env.USER_MANAGEMENT_URL || 'http://localhost:3002',
    languageProcessing: process.env.LANGUAGE_PROCESSING_URL || 'http://localhost:3003',
    negotiationCoach: process.env.NEGOTIATION_COACH_URL || 'http://localhost:3004',
    alertService: process.env.ALERT_SERVICE_URL || 'http://localhost:3005'
  },
  
  // CORS Configuration
  cors: {
    origin: process.env.CORS_ORIGIN?.split(',') || ['http://localhost:3000', 'http://localhost:3001'],
    credentials: true
  }
};