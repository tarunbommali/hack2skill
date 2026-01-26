/**
 * Text-to-Speech Service with multilingual support
 * Validates: Requirements 3.1, 3.3, 3.6
 */

import fs from 'fs';
import path from 'path';
import axios from 'axios';
import { ApiResponse, ERROR_CODES, LANGUAGE_CONFIG } from '@mandi-platform/shared';
import { config } from '../config/index';

export interface TextToSpeechOptions {
  language?: string;
  voice?: string;
  speed?: number; // 0.5 to 2.0
  pitch?: number; // -20 to 20
  volume?: number; // 0.0 to 1.0
  format?: 'mp3' | 'wav' | 'ogg';
}

export interface SpeechSynthesisResult {
  audioUrl: string;
  audioBuffer?: Buffer;
  duration: number;
  language: string;
  voice: string;
  format: string;
}

export class TextToSpeechService {
  private cache: Map<string, SpeechSynthesisResult> = new Map();
  private tempDir: string;

  constructor() {
    this.tempDir = config.upload.tempDir;
    this.ensureTempDirectory();
  }

  /**
   * Convert text to speech
   */
  async synthesizeSpeech(
    text: string,
    options: TextToSpeechOptions = {}
  ): Promise<ApiResponse<SpeechSynthesisResult>> {
    const startTime = Date.now();

    try {
      // Validate input
      if (!text || text.trim().length === 0) {
        return {
          success: false,
          error: {
            code: ERROR_CODES.INVALID_PRICE_DATA,
            message: 'Text is required for speech synthesis'
          },
          timestamp: new Date()
        };
      }

      if (text.length > 5000) {
        return {
          success: false,
          error: {
            code: ERROR_CODES.INVALID_PRICE_DATA,
            message: 'Text too long (max 5000 characters)'
          },
          timestamp: new Date()
        };
      }

      // Generate cache key
      const cacheKey = `${text}_${JSON.stringify(options)}`;
      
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

      // Set default options
      const synthesisOptions: Required<TextToSpeechOptions> = {
        language: options.language || 'hindi',
        voice: options.voice || this.getDefaultVoice(options.language || 'hindi'),
        speed: options.speed || 1.0,
        pitch: options.pitch || 0,
        volume: options.volume || 0.8,
        format: options.format || 'mp3'
      };

      // Validate language support
      if (!this.isLanguageSupported(synthesisOptions.language)) {
        return {
          success: false,
          error: {
            code: ERROR_CODES.UNSUPPORTED_LANGUAGE,
            message: `Language ${synthesisOptions.language} not supported for speech synthesis`
          },
          timestamp: new Date()
        };
      }

      // Try different TTS providers
      let result: SpeechSynthesisResult | null = null;

      // Try Azure first (better for Indian languages)
      if (config.textToSpeech.azure.enabled) {
        result = await this.synthesizeWithAzure(text, synthesisOptions);
      }

      // Fallback to Google if Azure fails
      if (!result && config.textToSpeech.google.enabled) {
        result = await this.synthesizeWithGoogle(text, synthesisOptions);
      }

      // Fallback to mock service for development
      if (!result && config.textToSpeech.mock.enabled) {
        result = await this.synthesizeWithMock(text, synthesisOptions);
      }

      if (!result) {
        return {
          success: false,
          error: {
            code: ERROR_CODES.SPEECH_RECOGNITION_FAILED,
            message: 'All text-to-speech services failed'
          },
          timestamp: new Date()
        };
      }

      // Add processing duration
      result.duration = Date.now() - startTime;

      // Cache the result
      this.cache.set(cacheKey, result);

      return {
        success: true,
        data: result,
        timestamp: new Date()
      };

    } catch (error: any) {
      console.error('[TTS] Error synthesizing speech:', error);
      
      return {
        success: false,
        error: {
          code: ERROR_CODES.SPEECH_RECOGNITION_FAILED,
          message: 'Speech synthesis failed',
          details: { originalError: error.message }
        },
        timestamp: new Date()
      };
    }
  }

  /**
   * Get available voices for a language
   */
  async getAvailableVoices(language: string): Promise<ApiResponse<Array<{
    name: string;
    gender: 'male' | 'female';
    language: string;
    region: string;
  }>>> {
    try {
      const voices = this.getVoicesForLanguage(language);
      
      return {
        success: true,
        data: voices,
        timestamp: new Date()
      };

    } catch (error: any) {
      return {
        success: false,
        error: {
          code: ERROR_CODES.UNSUPPORTED_LANGUAGE,
          message: 'Failed to get available voices'
        },
        timestamp: new Date()
      };
    }
  }

  /**
   * Azure Text-to-Speech implementation
   */
  private async synthesizeWithAzure(
    text: string,
    options: Required<TextToSpeechOptions>
  ): Promise<SpeechSynthesisResult | null> {
    try {
      if (!config.textToSpeech.azure.enabled) return null;

      const voiceName = this.mapVoiceToAzure(options.language, options.voice);
      const ssml = this.generateSSML(text, voiceName, options);

      const response = await axios.post(
        `https://${config.textToSpeech.azure.region}.tts.speech.microsoft.com/cognitiveservices/v1`,
        ssml,
        {
          headers: {
            'Ocp-Apim-Subscription-Key': config.textToSpeech.azure.subscriptionKey,
            'Content-Type': 'application/ssml+xml',
            'X-Microsoft-OutputFormat': this.getAzureOutputFormat(options.format)
          },
          responseType: 'arraybuffer',
          timeout: config.timeouts.textToSpeech
        }
      );

      if (response.status === 200) {
        const audioBuffer = Buffer.from(response.data);
        const fileName = `tts_${Date.now()}.${options.format}`;
        const filePath = path.join(this.tempDir, fileName);
        
        fs.writeFileSync(filePath, audioBuffer);

        return {
          audioUrl: `/temp/${fileName}`,
          audioBuffer,
          duration: 0, // Will be set by caller
          language: options.language,
          voice: options.voice,
          format: options.format
        };
      }

      return null;

    } catch (error: any) {
      console.error('[TTS] Azure synthesis failed:', error);
      return null;
    }
  }

  /**
   * Google Text-to-Speech implementation
   */
  private async synthesizeWithGoogle(
    text: string,
    options: Required<TextToSpeechOptions>
  ): Promise<SpeechSynthesisResult | null> {
    try {
      if (!config.textToSpeech.google.enabled) return null;

      // This would require Google Cloud Text-to-Speech client library
      // For now, return null to indicate not implemented
      console.warn('[TTS] Google Text-to-Speech not implemented yet');
      return null;

    } catch (error: any) {
      console.error('[TTS] Google synthesis failed:', error);
      return null;
    }
  }

  /**
   * Mock text-to-speech for development
   */
  private async synthesizeWithMock(
    text: string,
    options: Required<TextToSpeechOptions>
  ): Promise<SpeechSynthesisResult | null> {
    try {
      // Simulate processing delay
      await new Promise(resolve => setTimeout(resolve, 1500));

      // Create a mock audio file (empty file for now)
      const fileName = `mock_tts_${Date.now()}.${options.format}`;
      const filePath = path.join(this.tempDir, fileName);
      
      // Create a small mock audio buffer
      const mockAudioBuffer = Buffer.from('MOCK_AUDIO_DATA');
      fs.writeFileSync(filePath, mockAudioBuffer);

      return {
        audioUrl: `/temp/${fileName}`,
        audioBuffer: mockAudioBuffer,
        duration: 0,
        language: options.language,
        voice: options.voice,
        format: options.format
      };

    } catch (error: any) {
      console.error('[TTS] Mock synthesis failed:', error);
      return null;
    }
  }

  /**
   * Generate SSML for Azure TTS
   */
  private generateSSML(
    text: string,
    voiceName: string,
    options: Required<TextToSpeechOptions>
  ): string {
    const rate = options.speed === 1.0 ? 'medium' : 
                 options.speed < 1.0 ? 'slow' : 'fast';
    
    const pitch = options.pitch === 0 ? 'medium' :
                  options.pitch < 0 ? 'low' : 'high';

    return `
      <speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="en-US">
        <voice name="${voiceName}">
          <prosody rate="${rate}" pitch="${pitch}" volume="${options.volume}">
            ${text}
          </prosody>
        </voice>
      </speak>
    `.trim();
  }

  /**
   * Map language and voice to Azure voice names
   */
  private mapVoiceToAzure(language: string, voice: string): string {
    const azureVoices: Record<string, Record<string, string>> = {
      'hindi': {
        'female': 'hi-IN-SwaraNeural',
        'male': 'hi-IN-MadhurNeural'
      },
      'telugu': {
        'female': 'te-IN-ShrutiNeural',
        'male': 'te-IN-MohanNeural'
      },
      'tamil': {
        'female': 'ta-IN-PallaviNeural',
        'male': 'ta-IN-ValluvarNeural'
      },
      'marathi': {
        'female': 'mr-IN-AarohiNeural',
        'male': 'mr-IN-ManoharNeural'
      },
      'gujarati': {
        'female': 'gu-IN-DhwaniNeural',
        'male': 'gu-IN-NiranjanNeural'
      },
      'english': {
        'female': 'en-IN-NeerjaNeural',
        'male': 'en-IN-PrabhatNeural'
      }
    };

    return azureVoices[language]?.[voice] || azureVoices['hindi']['female'];
  }

  /**
   * Get Azure output format
   */
  private getAzureOutputFormat(format: string): string {
    const formatMap: Record<string, string> = {
      'mp3': 'audio-16khz-128kbitrate-mono-mp3',
      'wav': 'riff-16khz-16bit-mono-pcm',
      'ogg': 'ogg-16khz-16bit-mono-opus'
    };

    return formatMap[format] || formatMap['mp3'];
  }

  /**
   * Get default voice for language
   */
  private getDefaultVoice(language: string): string {
    const defaultVoices: Record<string, string> = {
      'hindi': 'female',
      'telugu': 'female',
      'tamil': 'female',
      'marathi': 'female',
      'gujarati': 'female',
      'english': 'female'
    };

    return defaultVoices[language] || 'female';
  }

  /**
   * Check if language is supported
   */
  private isLanguageSupported(language: string): boolean {
    return Object.keys(LANGUAGE_CONFIG).includes(language) &&
           LANGUAGE_CONFIG[language as keyof typeof LANGUAGE_CONFIG].voiceSupported;
  }

  /**
   * Get available voices for a language
   */
  private getVoicesForLanguage(language: string): Array<{
    name: string;
    gender: 'male' | 'female';
    language: string;
    region: string;
  }> {
    const voices = [
      { name: 'female', gender: 'female' as const, language, region: 'India' },
      { name: 'male', gender: 'male' as const, language, region: 'India' }
    ];

    return voices;
  }

  /**
   * Ensure temp directory exists
   */
  private ensureTempDirectory(): void {
    if (!fs.existsSync(this.tempDir)) {
      fs.mkdirSync(this.tempDir, { recursive: true });
    }
  }

  /**
   * Clear cache and temp files
   */
  clearCache(): void {
    this.cache.clear();
    
    // Clean up temp files older than 1 hour
    try {
      const files = fs.readdirSync(this.tempDir);
      const oneHourAgo = Date.now() - (60 * 60 * 1000);
      
      for (const file of files) {
        const filePath = path.join(this.tempDir, file);
        const stats = fs.statSync(filePath);
        
        if (stats.mtime.getTime() < oneHourAgo) {
          fs.unlinkSync(filePath);
        }
      }
    } catch (error) {
      console.warn('[TTS] Failed to clean temp files:', error);
    }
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