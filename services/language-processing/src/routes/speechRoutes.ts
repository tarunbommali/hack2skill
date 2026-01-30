/**
 * Speech Processing API Routes
 * Validates: Requirements 3.1, 3.2, 3.3, 3.4, 3.6
 */

import { Router, Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import rateLimit from 'express-rate-limit';
import { SpeechToTextService } from '../services/speechToTextService';
import { TextToSpeechService } from '../services/textToSpeechService';
import { config } from '../config/index';

const router = Router();
const sttService = new SpeechToTextService();
const ttsService = new TextToSpeechService();

// Rate limiting for speech processing endpoints
const speechRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // 20 requests per window (speech processing is resource intensive)
  message: {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many speech processing requests. Please try again later.'
    },
    timestamp: new Date()
  },
  standardHeaders: true,
  legacyHeaders: false
});

// Apply rate limiting to resource-intensive endpoints
router.use('/recognize', speechRateLimit);
router.use('/synthesize', speechRateLimit);
router.use('/detect-language', speechRateLimit);

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, config.upload.tempDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'audio-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: config.upload.maxFileSize,
    files: 1 // Only allow single file upload
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['audio/wav', 'audio/mp3', 'audio/mpeg', 'audio/ogg', 'audio/webm'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only audio files are allowed.'));
    }
  }
});

// Middleware to handle multer errors
const handleUploadError = (error: any, req: Request, res: Response, next: Function) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        error: {
          code: 'FILE_TOO_LARGE',
          message: 'Audio file is too large. Maximum size is 10MB.'
        },
        timestamp: new Date()
      });
    }
    if (error.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        success: false,
        error: {
          code: 'TOO_MANY_FILES',
          message: 'Only one audio file is allowed per request.'
        },
        timestamp: new Date()
      });
    }
  }

  if (error.message.includes('Invalid file type')) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'INVALID_FILE_TYPE',
        message: error.message
      },
      timestamp: new Date()
    });
  }

  next(error);
};

/**
 * POST /speech/recognize
 * Convert speech to text
 */
router.post('/recognize', upload.single('audio'), handleUploadError, async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'MISSING_AUDIO_FILE',
          message: 'Audio file is required'
        },
        timestamp: new Date()
      });
    }

    // Validate and sanitize input parameters
    const language = typeof req.body.language === 'string' ? req.body.language.trim().toLowerCase() : 'hindi';
    const enablePunctuation = req.body.enablePunctuation === 'true' || req.body.enablePunctuation === true;
    const maxAlternatives = Math.min(Math.max(parseInt(req.body.maxAlternatives) || 3, 1), 10); // Limit to 1-10

    // Validate language
    const supportedLanguages = ['hindi', 'telugu', 'tamil', 'marathi', 'gujarati', 'english'];
    if (!supportedLanguages.includes(language)) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'UNSUPPORTED_LANGUAGE',
          message: `Language '${language}' is not supported`
        },
        timestamp: new Date()
      });
    }

    const options = {
      language,
      enableAutomaticPunctuation: enablePunctuation,
      maxAlternatives
    };

    const result = await sttService.recognizeSpeech(req.file.path, options);

    const statusCode = result.success ? 200 : 400;
    res.status(statusCode).json(result);

  } catch (error: any) {
    console.error('[SpeechRoutes] Error in POST /recognize:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Speech synthesis failed'
      },
      timestamp: new Date()
    });
  }
});

/**
 * POST /speech/detect-language
 * Detect language from audio
 */
router.post('/detect-language', upload.single('audio'), handleUploadError, async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'MISSING_AUDIO_FILE',
          message: 'Audio file is required'
        },
        timestamp: new Date()
      });
    }

    const result = await sttService.detectLanguage(req.file.path);

    const statusCode = result.success ? 200 : 400;
    res.status(statusCode).json(result);

  } catch (error: any) {
    console.error('[SpeechRoutes] Error in POST /detect-language:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Language detection failed'
      },
      timestamp: new Date()
    });
  }
});

/**
 * POST /speech/synthesize
 * Convert text to speech
 */
router.post('/synthesize', async (req: Request, res: Response) => {
  try {
    const { text, language, voice, speed, pitch, volume, format } = req.body;

    // Validate and sanitize text input
    if (!text || typeof text !== 'string' || text.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'MISSING_TEXT',
          message: 'Text is required for speech synthesis'
        },
        timestamp: new Date()
      });
    }

    // Limit text length for security and performance
    const sanitizedText = text.trim();
    if (sanitizedText.length > 5000) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'TEXT_TOO_LONG',
          message: 'Text must be less than 5000 characters'
        },
        timestamp: new Date()
      });
    }

    // Validate and sanitize other parameters
    const supportedLanguages = ['hindi', 'telugu', 'tamil', 'marathi', 'gujarati', 'english'];
    const supportedVoices = ['male', 'female'];
    const supportedFormats = ['mp3', 'wav', 'ogg'];

    const sanitizedLanguage = typeof language === 'string' ? language.trim().toLowerCase() : 'hindi';
    const sanitizedVoice = typeof voice === 'string' ? voice.trim().toLowerCase() : 'female';
    const sanitizedFormat = typeof format === 'string' ? format.trim().toLowerCase() : 'mp3';

    // Validate parameters
    if (!supportedLanguages.includes(sanitizedLanguage)) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'UNSUPPORTED_LANGUAGE',
          message: `Language '${sanitizedLanguage}' is not supported`
        },
        timestamp: new Date()
      });
    }

    if (!supportedVoices.includes(sanitizedVoice)) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'UNSUPPORTED_VOICE',
          message: `Voice '${sanitizedVoice}' is not supported`
        },
        timestamp: new Date()
      });
    }

    if (!supportedFormats.includes(sanitizedFormat)) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'UNSUPPORTED_FORMAT',
          message: `Format '${sanitizedFormat}' is not supported`
        },
        timestamp: new Date()
      });
    }

    const options = {
      language: sanitizedLanguage,
      voice: sanitizedVoice,
      speed: Math.min(Math.max(parseFloat(speed) || 1.0, 0.5), 2.0),
      pitch: Math.min(Math.max(parseInt(pitch) || 0, -20), 20),
      volume: Math.min(Math.max(parseFloat(volume) || 0.8, 0.0), 1.0),
      format: sanitizedFormat as 'mp3' | 'wav' | 'ogg'
    };

    const result = await ttsService.synthesizeSpeech(sanitizedText, options);

    const statusCode = result.success ? 200 : 400;
    res.status(statusCode).json(result);

  } catch (error: any) {
    console.error('[SpeechRoutes] Error in POST /synthesize:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Speech synthesis failed'
      },
      timestamp: new Date()
    });
  }
});

/**
 * GET /speech/voices/:language
 * Get available voices for a language
 */
router.get('/voices/:language', async (req: Request, res: Response) => {
  try {
    const { language } = req.params;

    // Validate language parameter
    if (!language || typeof language !== 'string') {
      return res.status(400).json({
        success: false,
        error: {
          code: 'MISSING_LANGUAGE',
          message: 'Language parameter is required'
        },
        timestamp: new Date()
      });
    }

    const sanitizedLanguage = language.trim().toLowerCase();
    const supportedLanguages = ['hindi', 'telugu', 'tamil', 'marathi', 'gujarati', 'english'];

    if (!supportedLanguages.includes(sanitizedLanguage)) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'UNSUPPORTED_LANGUAGE',
          message: `Language '${sanitizedLanguage}' is not supported`
        },
        timestamp: new Date()
      });
    }

    const result = await ttsService.getAvailableVoices(sanitizedLanguage);

    const statusCode = result.success ? 200 : 400;
    res.status(statusCode).json(result);

  } catch (error: any) {
    console.error('[SpeechRoutes] Error in GET /voices/:language:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to get available voices'
      },
      timestamp: new Date()
    });
  }
});

/**
 * GET /speech/languages
 * Get supported languages
 */
router.get('/languages', async (req: Request, res: Response) => {
  try {
    const supportedLanguages = [
      { code: 'hindi', name: 'हिन्दी', region: 'India', voiceSupported: true },
      { code: 'telugu', name: 'తెలుగు', region: 'India', voiceSupported: true },
      { code: 'tamil', name: 'தமிழ்', region: 'India', voiceSupported: true },
      { code: 'marathi', name: 'मराठी', region: 'India', voiceSupported: true },
      { code: 'gujarati', name: 'ગુજરાતી', region: 'India', voiceSupported: true },
      { code: 'english', name: 'English', region: 'India', voiceSupported: true }
    ];

    res.json({
      success: true,
      data: supportedLanguages,
      timestamp: new Date()
    });

  } catch (error: any) {
    console.error('[SpeechRoutes] Error in GET /languages:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to get supported languages'
      },
      timestamp: new Date()
    });
  }
});

/**
 * GET /health
 * Health check endpoint
 */
router.get('/health', async (req: Request, res: Response) => {
  try {
    const sttStats = sttService.getCacheStats();
    const ttsStats = ttsService.getCacheStats();

    res.json({
      success: true,
      data: {
        status: 'healthy',
        services: {
          speechToText: 'healthy',
          textToSpeech: 'healthy'
        },
        cache: {
          stt: sttStats,
          tts: ttsStats
        }
      },
      timestamp: new Date()
    });

  } catch (error: any) {
    res.status(503).json({
      success: false,
      error: {
        code: 'SERVICE_UNAVAILABLE',
        message: 'Health check failed'
      },
      timestamp: new Date()
    });
  }
});

import { transcriptionController } from '../controllers/transcriptionController';

// ... existing code ...

/**
 * POST /speech-to-text/aws
 * Upload audio for AWS Transcribe
 */
router.post('/speech-to-text/aws', upload.single('audio'), handleUploadError, transcriptionController.uploadAudio);

/**
 * GET /speech-to-text/aws/:jobId
 * Get transcription status/result
 */
router.get('/speech-to-text/aws/:jobId', transcriptionController.getTranscriptionStatus);

export default router;