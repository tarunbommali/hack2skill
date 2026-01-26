/**
 * Configuration for Negotiation Coach Service
 */

export const config = {
  port: process.env.PORT || 3004,
  nodeEnv: process.env.NODE_ENV || 'development',
  
  // Cache configuration
  cache: {
    ttl: 60 * 60, // 1 hour
    maxKeys: 1000,
    checkPeriod: 60 * 10 // 10 minutes
  },
  
  // Rate limiting
  rateLimit: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100 // requests per window
  },
  
  // Negotiation parameters
  negotiation: {
    maxSessionDuration: 30 * 60 * 1000, // 30 minutes
    maxRounds: 10,
    minProfitMargin: 0.05, // 5%
    maxDiscountPercent: 0.25 // 25%
  },
  
  // Cultural context weights
  culturalWeights: {
    relationship: 0.3,
    respect: 0.25,
    patience: 0.2,
    persistence: 0.15,
    flexibility: 0.1
  }
} as const;