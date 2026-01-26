/**
 * Negotiation Session Manager
 * Validates: Requirements 4.1, 4.3, 4.5
 */

import NodeCache from 'node-cache';
import { v4 as uuidv4 } from 'uuid';
import {
  NegotiationSession,
  NegotiationContext,
  NegotiationStrategy,
  NegotiationMove,
  CulturalContext
} from '../models/negotiationModels';
import { config } from '../config/index';

export class SessionManager {
  private sessions: NodeCache;
  private phraseDatabase: Map<string, Map<string, string[]>> = new Map();

  constructor() {
    this.sessions = new NodeCache({
      stdTTL: config.negotiation.maxSessionDuration / 1000, // Convert to seconds
      checkperiod: config.cache.checkPeriod,
      maxKeys: config.cache.maxKeys
    });

    this.initializePhraseDatabase();
  }

  /**
   * Create a new negotiation session
   */
  async createSession(
    userId: string,
    context: NegotiationContext,
    strategy: NegotiationStrategy
  ): Promise<NegotiationSession> {
    const sessionId = uuidv4();
    const culturalContext = this.getCulturalContext(context.location.state);

    const session: NegotiationSession = {
      sessionId,
      userId,
      context,
      strategy,
      culturalContext,
      moves: [],
      currentRound: 0,
      status: 'active',
      startTime: new Date(),
      lastActivity: new Date()
    };

    this.sessions.set(sessionId, session);
    return session;
  }

  /**
   * Get negotiation session
   */
  async getSession(sessionId: string): Promise<NegotiationSession | null> {
    const session = this.sessions.get<NegotiationSession>(sessionId);
    if (session) {
      session.lastActivity = new Date();
      this.sessions.set(sessionId, session);
    }
    return session || null;
  }

  /**
   * Add move to session
   */
  async addMove(sessionId: string, move: NegotiationMove): Promise<void> {
    const session = this.sessions.get<NegotiationSession>(sessionId);
    if (!session) {
      throw new Error('Session not found');
    }

    session.moves.push(move);
    session.currentRound = Math.ceil(session.moves.length / 2);
    session.lastActivity = new Date();

    this.sessions.set(sessionId, session);
  }

  /**
   * End negotiation session
   */
  async endSession(
    sessionId: string,
    outcome: {
      finalPrice?: number;
      success: boolean;
      satisfaction: number;
      notes: string;
    }
  ): Promise<NegotiationSession> {
    const session = this.sessions.get<NegotiationSession>(sessionId);
    if (!session) {
      throw new Error('Session not found');
    }

    session.status = 'completed';
    session.outcome = outcome;
    session.lastActivity = new Date();

    this.sessions.set(sessionId, session);
    return session;
  }

  /**
   * Get negotiation phrases for a language and situation
   */
  async getNegotiationPhrases(
    language: string,
    situation: string = 'general'
  ): Promise<string[]> {
    const languagePhrases = this.phraseDatabase.get(language);
    if (!languagePhrases) {
      // Fallback to English if language not supported
      return this.phraseDatabase.get('english')?.get(situation) || [];
    }

    return languagePhrases.get(situation) || languagePhrases.get('general') || [];
  }

  /**
   * Get session statistics
   */
  getStats(): {
    activeSessions: number;
    totalSessions: number;
    cacheSize: number;
  } {
    const keys = this.sessions.keys();
    const activeSessions = keys.filter(key => {
      const session = this.sessions.get<NegotiationSession>(key);
      return session?.status === 'active';
    }).length;

    return {
      activeSessions,
      totalSessions: keys.length,
      cacheSize: this.sessions.getStats().keys
    };
  }

  /**
   * Clean up expired sessions
   */
  cleanupExpiredSessions(): number {
    const keys = this.sessions.keys();
    let cleanedCount = 0;

    for (const key of keys) {
      const session = this.sessions.get<NegotiationSession>(key);
      if (session) {
        const timeSinceLastActivity = Date.now() - session.lastActivity.getTime();
        if (timeSinceLastActivity > config.negotiation.maxSessionDuration) {
          this.sessions.del(key);
          cleanedCount++;
        }
      }
    }

    return cleanedCount;
  }

  /**
   * Get cultural context for a region
   */
  private getCulturalContext(state: string): CulturalContext {
    // This would typically come from a database
    const culturalContexts: Record<string, CulturalContext> = {
      'Maharashtra': {
        region: 'Maharashtra',
        tradingStyle: 'direct',
        respectLevel: 'medium',
        patienceExpected: 'medium',
        commonPhrases: ['चला, चांगला भाव द्या', 'हा भाव योग्य नाही'],
        taboos: ['Being too aggressive'],
        preferredApproach: 'Direct but respectful'
      },
      'Punjab': {
        region: 'Punjab',
        tradingStyle: 'relationship-based',
        respectLevel: 'high',
        patienceExpected: 'high',
        commonPhrases: ['ਸਾਡਾ ਪੁਰਾਣਾ ਰਿਸ਼ਤਾ ਹੈ', 'ਇਹ ਕੀਮਤ ਠੀਕ ਨਹੀਂ'],
        taboos: ['Rushing', 'Being disrespectful'],
        preferredApproach: 'Relationship-first'
      }
    };

    return culturalContexts[state] || {
      region: state,
      tradingStyle: 'direct',
      respectLevel: 'medium',
      patienceExpected: 'medium',
      commonPhrases: ['Good price please', 'This is not right'],
      taboos: ['Being disrespectful'],
      preferredApproach: 'Be polite and fair'
    };
  }

  /**
   * Initialize phrase database with multilingual negotiation phrases
   */
  private initializePhraseDatabase(): void {
    this.phraseDatabase = new Map();

    // Hindi phrases
    const hindiPhrases = new Map();
    hindiPhrases.set('general', [
      'अच्छा भाव दीजिए', // Give a good price
      'यह कीमत ठीक नहीं है', // This price is not right
      'हम पुराने ग्राहक हैं', // We are old customers
      'थोड़ा और कम करिए', // Reduce a little more
      'यह मेरा अंतिम भाव है' // This is my final price
    ]);
    hindiPhrases.set('opening', [
      'आज का भाव क्या है?', // What is today's price?
      'अच्छा माल है, अच्छा भाव दीजिए', // Good quality, give good price
      'हमारा पुराना रिश्ता है' // We have an old relationship
    ]);
    hindiPhrases.set('counter', [
      'यह बहुत ज्यादा है', // This is too much
      'थोड़ा कम करिए', // Reduce a little
      'आधे में मिल जाएगा?' // Will you give it for half?
    ]);
    hindiPhrases.set('closing', [
      'ठीक है, यही सही', // Okay, this is fine
      'अगली बार बेहतर भाव दीजिएगा', // Give better price next time
      'धन्यवाद' // Thank you
    ]);

    // Telugu phrases
    const teluguPhrases = new Map();
    teluguPhrases.set('general', [
      'మంచి ధర ఇవ్వండి', // Give a good price
      'ఈ ధర సరికాదు', // This price is not right
      'మేము పాత కస్టమర్లు', // We are old customers
      'కొంచెం తగ్గించండి', // Reduce a little
      'ఇది నా చివరి ధర' // This is my final price
    ]);

    // Tamil phrases
    const tamilPhrases = new Map();
    tamilPhrases.set('general', [
      'நல்ல விலை கொடுங்கள்', // Give a good price
      'இந்த விலை சரியில்லை', // This price is not right
      'நாங்கள் பழைய வாடிக்கையாளர்கள்', // We are old customers
      'கொஞ்சம் குறையுங்கள்', // Reduce a little
      'இது என் கடைசி விலை' // This is my final price
    ]);

    // English phrases
    const englishPhrases = new Map();
    englishPhrases.set('general', [
      'Please give a good price',
      'This price is not reasonable',
      'We are regular customers',
      'Can you reduce it a bit?',
      'This is my final offer'
    ]);
    englishPhrases.set('opening', [
      'What is your best price?',
      'The quality looks good, what is your rate?',
      'We have been dealing for long time'
    ]);
    englishPhrases.set('counter', [
      'That is too expensive',
      'Can you do better than this?',
      'What is your lowest price?'
    ]);
    englishPhrases.set('closing', [
      'Okay, that sounds fair',
      'Thank you for the good price',
      'We will continue our business'
    ]);

    this.phraseDatabase.set('hindi', hindiPhrases);
    this.phraseDatabase.set('telugu', teluguPhrases);
    this.phraseDatabase.set('tamil', tamilPhrases);
    this.phraseDatabase.set('english', englishPhrases);
  }
}