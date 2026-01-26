/**
 * Configuration for Price Intelligence Service
 */

export const config = {
  port: process.env.PORT || 3001,
  nodeEnv: process.env.NODE_ENV || 'development',
  
  // Redis configuration
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379'),
    password: process.env.REDIS_PASSWORD,
    db: parseInt(process.env.REDIS_DB || '0')
  },
  
  // Government API configurations
  apis: {
    enam: {
      baseUrl: process.env.ENAM_API_URL || 'https://api.enam.gov.in',
      apiKey: process.env.ENAM_API_KEY || '',
      timeout: 5000,
      retryAttempts: 3,
      retryDelay: 2000
    },
    stateApis: {
      maharashtra: {
        baseUrl: process.env.MH_API_URL || '',
        apiKey: process.env.MH_API_KEY || '',
        timeout: 5000
      },
      karnataka: {
        baseUrl: process.env.KA_API_URL || '',
        apiKey: process.env.KA_API_KEY || '',
        timeout: 5000
      }
    }
  },
  
  // Caching configuration
  cache: {
    priceDataTtl: 15 * 60, // 15 minutes
    offlineDataTtl: 24 * 60 * 60, // 24 hours
    regionalAnalysisTtl: 30 * 60 // 30 minutes
  },
  
  // Rate limiting
  rateLimit: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100 // requests per window
  }
} as const;