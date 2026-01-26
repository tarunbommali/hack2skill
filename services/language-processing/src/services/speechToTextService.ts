/**
 * Speech-to-Text Service with multilingual support
 * Validates: Requirements 3.1, 3.2, 3.4, 3.6
 */

import fs from 'fs';
import axios from 'axios';
import FormData from 'form-data';
import { ApiResponse, ERROR_CODES, LANGUAGE_CONFIG } from '@mandi-platform/shared';
import { config } from '../config/index';

export interface SpeechRecognitionResult {
  text: string;
  confidence: number;
  language: string;
  duration: number;
  alternatives?: Array<{
    text: string;
    confidence: number;
  }>;
}

export interface SpeechRecognitionOptions {
  language?: string;
  enableAutomaticPunctuation?: boolean;
  enableWordTimeOffsets?: boolean;
  maxAlternatives?: number;
}

export class SpeechToTextService {
  private cache: Map<string, SpeechRecognitionResult> = new Map();

  /**
   * Convert speech to text with language detection
   */
  async recognizeSpeech(
    audioFilePath: string,
    options: SpeechRecognitionOptions = {}
  ): Promise<ApiResponse<SpeechRecognitionResult>> {
    const startTime = Date.now();
    
    try {
      // Generate cache key
      const fileStats = fs.statSync(audioFilePath);
      const cacheKey = `${audioFilePath}_${fileStats.mtime.getTime()}_${JSON.stringify(options)}`;
      
      // Check cache first
      if (this.cache.has(cacheKey)) {
        const cachedResult = this.cache.get(cacheKey)!;
        return {
          success: true,
          data: cachedResult,
          timestamp: new Date(),
          fromCache: true
        };
      }

      // Validate audio file
      const validation = await this.validateAudioFile(audioFilePath);
      if (!validation.isValid) {
        return {
          success: false,
          error: {
            code: ERROR_CODES.AUDIO_QUALITY_POOR,
            message: validation.error || 'Invalid audio file'
          },
          timestamp: new Date()
        };
      }

      // Try different speech recognition providers
      let result: SpeechRecognitionResult | null = null;

      // Try Azure first (better for Indian languages)
      if (config.speechToText.azure.enabled) {
        result = await this.recognizeWithAzure(audioFilePath, options);
      }

      // Fallback to Google if Azure fails
      if (!result && config.speechToText.google.enabled) {
        result = await this.recognizeWithGoogle(audioFilePath, options);
      }

      // Fallback to mock service for development
      if (!result && config.speechToText.mock.enabled) {
        result = await this.recognizeWithMock(audioFilePath, options);
      }

      if (!result) {
        return {
          success: false,
          error: {
            code: ERROR_CODES.SPEECH_RECOGNITION_FAILED,
            message: 'All speech recognition services failed'
          },
          timestamp: new Date()
        };
      }

      // Add processing duration
      result.duration = Date.now() - startTime;

      // Cache the result
      this.cache.set(cacheKey, result);

      // Clean up temporary file
      try {
        fs.unlinkSync(audioFilePath);
      } catch (error) {
        console.warn('[STT] Failed to clean up temp file:', error);
      }

      return {
        success: true,
        data: result,
        timestamp: new Date()
      };

    } catch (error: any) {
      console.error('[STT] Error recognizing speech:', error);
      
      return {
        success: false,
        error: {
          code: ERROR_CODES.SPEECH_RECOGNITION_FAILED,
          message: 'Speech recognition failed',
          details: { originalError: error.message }
        },
        timestamp: new Date()
      };
    }
  }

  /**
   * Detect language from audio
   */
  async detectLanguage(audioFilePath: string): Promise<ApiResponse<{
    language: string;
    confidence: number;
    supportedLanguages: string[];
  }>> {
    try {
      // For now, use a simplified approach - in production, would use dedicated language detection
      const recognitionResult = await this.recognizeSpeech(audioFilePath, {
        maxAlternatives: 3
      });

      if (!recognitionResult.success || !recognitionResult.data) {
        return {
          success: false,
          error: {
            code: ERROR_CODES.SPEECH_RECOGNITION_FAILED,
            message: 'Failed to detect language'
          },
          timestamp: new Date()
        };
      }

      const detectedLanguage = recognitionResult.data.language || 'hindi';
      const supportedLanguages = Object.keys(LANGUAGE_CONFIG).filter(
        lang => LANGUAGE_CONFIG[lang as keyof typeof LANGUAGE_CONFIG].voiceSupported
      );

      return {
        success: true,
        data: {
          language: detectedLanguage,
          confidence: recognitionResult.data.confidence,
          supportedLanguages
        },
        timestamp: new Date()
      };

    } catch (error: any) {
      return {
        success: false,
        error: {
          code: ERROR_CODES.SPEECH_RECOGNITION_FAILED,
          message: 'Language detection failed'
        },
        timestamp: new Date()
      };
    }
  }

  /**
   * Azure Speech-to-Text implementation
   */
  private async recognizeWithAzure(
    audioFilePath: string,
    options: SpeechRecognitionOptions
  ): Promise<SpeechRecognitionResult | null> {
    try {
      if (!config.speechToText.azure.enabled) return null;

      const audioData = fs.readFileSync(audioFilePath);
      const language = this.mapLanguageToAzureCode(options.language || 'hindi');

      const response = await axios.post(
        `https://${config.speechToText.azure.region}.stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1`,
        audioData,
        {
          headers: {
            'Ocp-Apim-Subscription-Key': config.speechToText.azure.subscriptionKey,
            'Content-Type': 'audio/wav',
            'Accept': 'application/json'
          },
          params: {
            language: language,
            format: 'detailed'
          },
          timeout: config.timeouts.speechRecognition
        }
      );

      if (response.data.RecognitionStatus === 'Success') {
        return {
          text: response.data.DisplayText || '',
          confidence: response.data.Confidence || 0.8,
          language: options.language || 'hindi',
          duration: 0, // Will be set by caller
          alternatives: response.data.NBest?.slice(1).map((alt: any) => ({
            text: alt.Display,
            confidence: alt.Confidence
          }))
        };
      }

      return null;

    } catch (error: any) {
      console.error('[STT] Azure recognition failed:', error);
      return null;
    }
  }

  /**
   * Google Speech-to-Text implementation
   */
  private async recognizeWithGoogle(
    audioFilePath: string,
    options: SpeechRecognitionOptions
  ): Promise<SpeechRecognitionResult | null> {
    try {
      if (!config.speechToText.google.enabled) return null;

      // This would require Google Cloud Speech-to-Text client library
      // For now, return null to indicate not implemented
      console.warn('[STT] Google Speech-to-Text not implemented yet');
      return null;

    } catch (error: any) {
      console.error('[STT] Google recognition failed:', error);
      return null;
    }
  }

  /**
   * Mock speech recognition for development
   */
  private async recognizeWithMock(
    audioFilePath: string,
    options: SpeechRecognitionOptions
  ): Promise<SpeechRecognitionResult | null> {
    try {
      // Simulate processing delay
      await new Promise(resolve => setTimeout(resolve, 1000));

      const mockTexts = {
        hindi: 'आज चावल की कीमत क्या है?',
        telugu: 'ఈరోజు బియ్యం ధర ఎంత?',
        tamil: 'இன்று அரிசி விலை என்ன?',
        marathi: 'आज तांदळाची किंमत काय आहे?',
        gujarati: 'આજે ચોખાની કિંમત કેટલી છે?',
        english: 'What is the price of rice today?'
      };

      const language = options.language || 'hindi';
      const text = mockTexts[language as keyof typeof mockTexts] || mockTexts.english;

      return {
        text,
        confidence: 0.85,
        language,
        duration: 0,
        alternatives: [
          { text: text.replace('?', ''), confidence: 0.75 },
          { text: text.replace('आज', 'कल'), confidence: 0.65 }
        ]
      };

    } catch (error: any) {
      console.error('[STT] Mock recognition failed:', error);
      return null;
    }
  }

  /**
   * Validate audio file format and quality
   */
  private async validateAudioFile(filePath: string): Promise<{
    isValid: boolean;
    error?: string;
  }> {
    try {
      const stats = fs.statSync(filePath);
      
      // Check file size (max 10MB)
      if (stats.size > config.upload.maxFileSize) {
        return {
          isValid: false,
          error: 'Audio file too large (max 10MB)'
        };
      }

      // Check if file exists and is readable
      if (!fs.existsSync(filePath)) {
        return {
          isValid: false,
          error: 'Audio file not found'
        };
      }

      // Basic validation - in production, would check audio format, duration, etc.
      return { isValid: true };

    } catch (error: any) {
      return {
        isValid: false,
        error: 'Failed to validate audio file'
      };
    }
  }

  /**
   * Map platform language codes to Azure language codes
   */
  private mapLanguageToAzureCode(language: string): string {
    const languageMap: Record<string, string> = {
      'hindi': 'hi-IN',
      'telugu': 'te-IN',
      'tamil': 'ta-IN',
      'marathi': 'mr-IN',
      'gujarati': 'gu-IN',
      'english': 'en-IN'
    };

    return languageMap[language] || 'hi-IN';
  }

  /**
   * Clear cache
   */
  clearCache(): void {
    this.cache.clear();
  }

  /**
   * Get cache statistics
   */
  getCacheStats(): { size: number; keys: string[] } {
    return {
      size: this.cache.size,
      keys: Array.from(this.cache.keys())
    };
  }
}