/**
 * Negotiation data models
 * Validates: Requirements 4.1, 4.2, 4.3, 4.4, 4.6
 */

export interface NegotiationContext {
  commodity: string;
  quantity: number;
  basePrice: number;
  targetPrice: number;
  marketPrice: number;
  userType: 'farmer' | 'vendor' | 'trader' | 'buyer';
  location: {
    state: string;
    district: string;
    market: string;
  };
  season: string;
  language: string;
}

export interface CulturalContext {
  region: string;
  tradingStyle: 'direct' | 'relationship-based' | 'formal' | 'casual';
  respectLevel: 'high' | 'medium' | 'low';
  patienceExpected: 'high' | 'medium' | 'low';
  commonPhrases: string[];
  taboos: string[];
  preferredApproach: string;
}

export interface NegotiationStrategy {
  strategyId: string;
  approach: 'aggressive' | 'moderate' | 'conservative';
  openingOffer: number;
  minimumAcceptable: number;
  maximumOffer: number;
  concessionPattern: 'linear' | 'exponential' | 'stepped';
  timeStrategy: 'quick' | 'patient' | 'deadline-driven';
  culturalAdaptations: string[];
  riskLevel: 'low' | 'medium' | 'high';
}

export interface NegotiationMove {
  moveId: string;
  type: 'offer' | 'counter-offer' | 'question' | 'statement' | 'concession';
  amount?: number;
  message: string;
  reasoning: string;
  expectedResponse: string[];
  confidence: number;
  culturalNotes?: string;
}

export interface NegotiationSession {
  sessionId: string;
  userId: string;
  context: NegotiationContext;
  strategy: NegotiationStrategy;
  culturalContext: CulturalContext;
  moves: NegotiationMove[];
  currentRound: number;
  status: 'active' | 'completed' | 'abandoned' | 'paused';
  startTime: Date;
  lastActivity: Date;
  outcome?: {
    finalPrice?: number;
    success: boolean;
    satisfaction: number; // 1-10
    notes: string;
  };
}

export interface NegotiationAdvice {
  adviceId: string;
  sessionId: string;
  situation: string;
  recommendation: string;
  alternatives: string[];
  phrases: {
    [language: string]: string[];
  };
  warnings: string[];
  confidence: number;
  reasoning: string;
}

export interface MarketIntelligence {
  commodity: string;
  region: string;
  averageNegotiationTime: number; // minutes
  successfulDiscountRange: {
    min: number;
    max: number;
  };
  commonTactics: string[];
  seasonalFactors: string[];
  culturalConsiderations: string[];
}