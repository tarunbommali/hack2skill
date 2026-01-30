/**
 * Configuration for Language Processing Service
 */

export const config = {
  port: process.env.PORT || 3003,
  nodeEnv: process.env.NODE_ENV || 'development',

  // Database configuration
  database: {
    uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/mandi-ai'
  },

  // AWS Configuration
  aws: {
    region: process.env.AWS_REGION || 'ap-south-1',
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
    s3Bucket: process.env.S3_BUCKET || 'mandi-voice-assets'
  },

  // Speech-to-Text API configurations
  speechToText: {
    // Google Cloud Speech-to-Text
    google: {
      projectId: process.env.GOOGLE_CLOUD_PROJECT_ID || '',
      keyFilename: process.env.GOOGLE_CLOUD_KEY_FILE || '',
      enabled: process.env.GOOGLE_STT_ENABLED === 'true'
    },

    // Azure Cognitive Services
    azure: {
      subscriptionKey: process.env.AZURE_SPEECH_KEY || '',
      region: process.env.AZURE_SPEECH_REGION || 'centralindia',
      enabled: process.env.AZURE_STT_ENABLED === 'true'
    },

    // Fallback/Mock configuration
    mock: {
      enabled: process.env.MOCK_STT_ENABLED !== 'false' // Default to true for development
    }
  },

  // Text-to-Speech API configurations
  textToSpeech: {
    // Google Cloud Text-to-Speech
    google: {
      projectId: process.env.GOOGLE_CLOUD_PROJECT_ID || '',
      keyFilename: process.env.GOOGLE_CLOUD_KEY_FILE || '',
      enabled: process.env.GOOGLE_TTS_ENABLED === 'true'
    },

    // Azure Cognitive Services
    azure: {
      subscriptionKey: process.env.AZURE_SPEECH_KEY || '',
      region: process.env.AZURE_SPEECH_REGION || 'centralindia',
      enabled: process.env.AZURE_TTS_ENABLED === 'true'
    },

    // Fallback/Mock configuration
    mock: {
      enabled: process.env.MOCK_TTS_ENABLED !== 'false' // Default to true for development
    }
  },

  // Translation API configurations
  translation: {
    // Google Translate
    google: {
      projectId: process.env.GOOGLE_CLOUD_PROJECT_ID || '',
      keyFilename: process.env.GOOGLE_CLOUD_KEY_FILE || '',
      enabled: process.env.GOOGLE_TRANSLATE_ENABLED === 'true'
    },

    // Azure Translator
    azure: {
      subscriptionKey: process.env.AZURE_TRANSLATOR_KEY || '',
      region: process.env.AZURE_TRANSLATOR_REGION || 'centralindia',
      endpoint: process.env.AZURE_TRANSLATOR_ENDPOINT || 'https://api.cognitive.microsofttranslator.com',
      enabled: process.env.AZURE_TRANSLATE_ENABLED === 'true'
    }
  },

  // Cache configuration
  cache: {
    ttl: 60 * 60, // 1 hour
    maxKeys: 1000,
    checkPeriod: 60 * 10 // 10 minutes
  },

  // File upload limits
  upload: {
    maxFileSize: 10 * 1024 * 1024, // 10MB
    allowedMimeTypes: ['audio/wav', 'audio/mp3', 'audio/mpeg', 'audio/ogg', 'audio/webm'],
    tempDir: process.env.TEMP_DIR || './temp'
  },

  // Rate limiting
  rateLimit: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100 // requests per window
  },

  // Processing timeouts
  timeouts: {
    speechRecognition: 30000, // 30 seconds
    textToSpeech: 20000, // 20 seconds
    translation: 10000 // 10 seconds
  }
} as const;