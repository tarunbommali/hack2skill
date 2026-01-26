/**
 * Negotiation Strategy Engine
 * Validates: Requirements 4.1, 4.2, 4.3, 4.4
 */

import { v4 as uuidv4 } from 'uuid';
import {
  NegotiationContext,
  NegotiationStrategy,
  CulturalContext,
  MarketIntelligence,
  NegotiationMove
} from '../models/negotiationModels';
import { config } from '../config/index';

export class StrategyEngine {
  private marketIntelligence: Map<string, MarketIntelligence> = new Map();
  private culturalDatabase: Map<string, CulturalContext> = new Map();

  constructor() {
    this.initializeCulturalDatabase();
    this.initializeMarketIntelligence();
  }

  /**
   * Generate negotiation strategy based on context
   */
  generateStrategy(context: NegotiationContext): NegotiationStrategy {
    const cultural = this.getCulturalContext(context.location.state);
    const market = this.getMarketIntelligence(context.commodity, context.location.state);
    
    // Determine approach based on context
    const approach = this.determineApproach(context, cultural, market);
    
    // Calculate price ranges
    const priceRange = this.calculatePriceRange(context, approach);
    
    // Determine concession pattern
    const concessionPattern = this.determineConcessionPattern(approach, cultural);
    
    // Generate cultural adaptations
    const culturalAdaptations = this.generateCulturalAdaptations(cultural, context);

    return {
      strategyId: uuidv4(),
      approach,
      openingOffer: priceRange.opening,
      minimumAcceptable: priceRange.minimum,
      maximumOffer: priceRange.maximum,
      concessionPattern,
      timeStrategy: this.determineTimeStrategy(cultural, market),
      culturalAdaptations,
      riskLevel: this.assessRiskLevel(context, approach)
    };
  }

  /**
   * Generate next negotiation move
   */
  generateNextMove(
    context: NegotiationContext,
    strategy: NegotiationStrategy,
    previousMoves: NegotiationMove[],
    buyerOffer?: number
  ): NegotiationMove {
    const cultural = this.getCulturalContext(context.location.state);
    const currentRound = previousMoves.length + 1;
    
    // Determine move type
    const moveType = this.determineMoveType(currentRound, buyerOffer, strategy);
    
    // Calculate offer amount if applicable
    let amount: number | undefined;
    if (moveType === 'offer' || moveType === 'counter-offer') {
      amount = this.calculateCounterOffer(
        context,
        strategy,
        buyerOffer,
        currentRound,
        previousMoves
      );
    }

    // Generate message and reasoning
    const { message, reasoning } = this.generateMoveContent(
      moveType,
      amount,
      context,
      cultural,
      currentRound
    );

    // Generate expected responses
    const expectedResponse = this.generateExpectedResponses(
      moveType,
      amount,
      buyerOffer,
      cultural
    );

    return {
      moveId: uuidv4(),
      type: moveType,
      amount,
      message,
      reasoning,
      expectedResponse,
      confidence: this.calculateConfidence(context, strategy, currentRound),
      culturalNotes: this.generateCulturalNotes(cultural, moveType)
    };
  }

  /**
   * Analyze buyer's offer and provide advice
   */
  analyzeOffer(
    buyerOffer: number,
    context: NegotiationContext,
    strategy: NegotiationStrategy
  ): {
    recommendation: 'accept' | 'counter' | 'reject';
    reasoning: string;
    suggestedCounter?: number;
    warnings: string[];
  } {
    const profitMargin = (buyerOffer - context.basePrice) / context.basePrice;
    const marketDeviation = (buyerOffer - context.marketPrice) / context.marketPrice;
    
    const warnings: string[] = [];
    
    // Check if offer is below minimum acceptable
    if (buyerOffer < strategy.minimumAcceptable) {
      warnings.push(`Offer is ${((strategy.minimumAcceptable - buyerOffer) / buyerOffer * 100).toFixed(1)}% below your minimum acceptable price`);
    }
    
    // Check if offer is significantly below market price
    if (marketDeviation < -0.2) {
      warnings.push('Offer is more than 20% below current market price');
    }
    
    // Check profit margin
    if (profitMargin < config.negotiation.minProfitMargin) {
      warnings.push(`Profit margin (${(profitMargin * 100).toFixed(1)}%) is below recommended minimum`);
    }

    // Determine recommendation
    let recommendation: 'accept' | 'counter' | 'reject';
    let reasoning: string;
    let suggestedCounter: number | undefined;

    if (buyerOffer >= strategy.minimumAcceptable && profitMargin >= config.negotiation.minProfitMargin) {
      recommendation = 'accept';
      reasoning = 'Offer meets your minimum requirements and provides acceptable profit margin';
    } else if (buyerOffer >= context.basePrice) {
      recommendation = 'counter';
      reasoning = 'Offer covers costs but could be improved. Counter with a higher price';
      suggestedCounter = this.calculateCounterOffer(context, strategy, buyerOffer, 1, []);
    } else {
      recommendation = 'reject';
      reasoning = 'Offer is below your cost price. Politely decline and explain your position';
    }

    return {
      recommendation,
      reasoning,
      suggestedCounter,
      warnings
    };
  }

  /**
   * Initialize cultural database with regional trading practices
   */
  private initializeCulturalDatabase(): void {
    // Maharashtra - Business-focused, direct approach
    this.culturalDatabase.set('Maharashtra', {
      region: 'Maharashtra',
      tradingStyle: 'direct',
      respectLevel: 'medium',
      patienceExpected: 'medium',
      commonPhrases: [
        'चला, चांगला भाव द्या', // Come on, give a good price
        'हा भाव योग्य नाही', // This price is not right
        'आम्ही मित्र आहोत' // We are friends
      ],
      taboos: ['Being too aggressive', 'Ignoring relationship'],
      preferredApproach: 'Build rapport first, then negotiate on merit'
    });

    // Punjab - Relationship-based, patient approach
    this.culturalDatabase.set('Punjab', {
      region: 'Punjab',
      tradingStyle: 'relationship-based',
      respectLevel: 'high',
      patienceExpected: 'high',
      commonPhrases: [
        'ਸਾਡਾ ਪੁਰਾਣਾ ਰਿਸ਼ਤਾ ਹੈ', // We have an old relationship
        'ਇਹ ਕੀਮਤ ਠੀਕ ਨਹੀਂ', // This price is not right
        'ਤੁਸੀਂ ਸਮਝਦਾਰ ਹੋ' // You are wise
      ],
      taboos: ['Rushing the process', 'Being disrespectful'],
      preferredApproach: 'Emphasize long-term relationship and mutual benefit'
    });

    // Tamil Nadu - Formal, respectful approach
    this.culturalDatabase.set('Tamil Nadu', {
      region: 'Tamil Nadu',
      tradingStyle: 'formal',
      respectLevel: 'high',
      patienceExpected: 'medium',
      commonPhrases: [
        'நல்ல விலை கொடுங்கள்', // Give a good price
        'இது சரியான விலை இல்லை', // This is not the right price
        'நாம் நண்பர்கள்' // We are friends
      ],
      taboos: ['Being too casual', 'Ignoring hierarchy'],
      preferredApproach: 'Show respect, use formal language, emphasize quality'
    });

    // Add more states as needed
  }

  /**
   * Initialize market intelligence data
   */
  private initializeMarketIntelligence(): void {
    // Rice market intelligence
    this.marketIntelligence.set('Rice-Maharashtra', {
      commodity: 'Rice',
      region: 'Maharashtra',
      averageNegotiationTime: 15,
      successfulDiscountRange: { min: 0.05, max: 0.15 },
      commonTactics: ['Quality emphasis', 'Bulk discount', 'Relationship leverage'],
      seasonalFactors: ['Post-harvest surplus', 'Festival demand'],
      culturalConsiderations: ['Direct communication preferred', 'Time-conscious traders']
    });

    // Wheat market intelligence
    this.marketIntelligence.set('Wheat-Punjab', {
      commodity: 'Wheat',
      region: 'Punjab',
      averageNegotiationTime: 25,
      successfulDiscountRange: { min: 0.03, max: 0.12 },
      commonTactics: ['Relationship emphasis', 'Long-term partnership', 'Quality assurance'],
      seasonalFactors: ['Harvest timing', 'Storage costs'],
      culturalConsiderations: ['Relationship-first approach', 'Patient negotiation style']
    });
  }

  /**
   * Get cultural context for a region
   */
  private getCulturalContext(state: string): CulturalContext {
    return this.culturalDatabase.get(state) || {
      region: state,
      tradingStyle: 'direct',
      respectLevel: 'medium',
      patienceExpected: 'medium',
      commonPhrases: ['Good price please', 'This is not right', 'We are partners'],
      taboos: ['Being disrespectful'],
      preferredApproach: 'Be polite and fair'
    };
  }

  /**
   * Get market intelligence for commodity and region
   */
  private getMarketIntelligence(commodity: string, state: string): MarketIntelligence {
    const key = `${commodity}-${state}`;
    return this.marketIntelligence.get(key) || {
      commodity,
      region: state,
      averageNegotiationTime: 20,
      successfulDiscountRange: { min: 0.05, max: 0.15 },
      commonTactics: ['Quality emphasis', 'Fair pricing'],
      seasonalFactors: ['Market conditions'],
      culturalConsiderations: ['Respectful approach']
    };
  }

  /**
   * Determine negotiation approach
   */
  private determineApproach(
    context: NegotiationContext,
    cultural: CulturalContext,
    market: MarketIntelligence
  ): 'aggressive' | 'moderate' | 'conservative' {
    let score = 0;

    // Market position
    const marketDeviation = (context.targetPrice - context.marketPrice) / context.marketPrice;
    if (marketDeviation > 0.1) score += 2; // Above market
    else if (marketDeviation < -0.1) score -= 2; // Below market

    // Cultural factors
    if (cultural.tradingStyle === 'direct') score += 1;
    if (cultural.respectLevel === 'high') score -= 1;
    if (cultural.patienceExpected === 'high') score -= 1;

    // User type
    if (context.userType === 'trader') score += 1;
    if (context.userType === 'farmer') score -= 1;

    if (score >= 2) return 'aggressive';
    if (score <= -2) return 'conservative';
    return 'moderate';
  }

  /**
   * Calculate price range for strategy
   */
  private calculatePriceRange(
    context: NegotiationContext,
    approach: 'aggressive' | 'moderate' | 'conservative'
  ): { opening: number; minimum: number; maximum: number } {
    const basePrice = context.basePrice;
    const targetPrice = context.targetPrice;
    const marketPrice = context.marketPrice;

    let openingMultiplier: number;
    let minimumMultiplier: number;

    switch (approach) {
      case 'aggressive':
        openingMultiplier = 1.25; // Start 25% above target
        minimumMultiplier = 1.05; // Accept 5% above base
        break;
      case 'conservative':
        openingMultiplier = 1.10; // Start 10% above target
        minimumMultiplier = 1.02; // Accept 2% above base
        break;
      default: // moderate
        openingMultiplier = 1.15; // Start 15% above target
        minimumMultiplier = 1.03; // Accept 3% above base
    }

    return {
      opening: Math.min(targetPrice * openingMultiplier, marketPrice * 1.3),
      minimum: basePrice * minimumMultiplier,
      maximum: Math.max(targetPrice * 1.2, marketPrice * 1.1)
    };
  }

  /**
   * Determine concession pattern
   */
  private determineConcessionPattern(
    approach: 'aggressive' | 'moderate' | 'conservative',
    cultural: CulturalContext
  ): 'linear' | 'exponential' | 'stepped' {
    if (cultural.patienceExpected === 'high') return 'stepped';
    if (approach === 'aggressive') return 'exponential';
    return 'linear';
  }

  /**
   * Generate cultural adaptations
   */
  private generateCulturalAdaptations(
    cultural: CulturalContext,
    context: NegotiationContext
  ): string[] {
    const adaptations: string[] = [];

    adaptations.push(`Use ${cultural.tradingStyle} communication style`);
    adaptations.push(`Show ${cultural.respectLevel} level of respect`);
    adaptations.push(`Be prepared for ${cultural.patienceExpected} patience expectations`);
    adaptations.push(cultural.preferredApproach);

    if (cultural.taboos.length > 0) {
      adaptations.push(`Avoid: ${cultural.taboos.join(', ')}`);
    }

    return adaptations;
  }

  /**
   * Determine time strategy
   */
  private determineTimeStrategy(
    cultural: CulturalContext,
    market: MarketIntelligence
  ): 'quick' | 'patient' | 'deadline-driven' {
    if (cultural.patienceExpected === 'high') return 'patient';
    if (market.averageNegotiationTime < 15) return 'quick';
    return 'deadline-driven';
  }

  /**
   * Assess risk level
   */
  private assessRiskLevel(
    context: NegotiationContext,
    approach: 'aggressive' | 'moderate' | 'conservative'
  ): 'low' | 'medium' | 'high' {
    let riskScore = 0;

    // Market position risk
    const marketDeviation = Math.abs(context.targetPrice - context.marketPrice) / context.marketPrice;
    if (marketDeviation > 0.2) riskScore += 2;
    else if (marketDeviation > 0.1) riskScore += 1;

    // Approach risk
    if (approach === 'aggressive') riskScore += 2;
    else if (approach === 'conservative') riskScore -= 1;

    // Quantity risk
    if (context.quantity > 1000) riskScore += 1; // Large quantities are riskier

    if (riskScore >= 3) return 'high';
    if (riskScore <= 0) return 'low';
    return 'medium';
  }

  /**
   * Determine next move type
   */
  private determineMoveType(
    round: number,
    buyerOffer?: number,
    strategy?: NegotiationStrategy
  ): 'offer' | 'counter-offer' | 'question' | 'statement' | 'concession' {
    if (round === 1) return 'offer';
    if (buyerOffer) return 'counter-offer';
    if (round % 3 === 0) return 'question'; // Ask questions periodically
    return 'statement';
  }

  /**
   * Calculate counter offer
   */
  private calculateCounterOffer(
    context: NegotiationContext,
    strategy: NegotiationStrategy,
    buyerOffer?: number,
    round: number = 1,
    previousMoves: NegotiationMove[] = []
  ): number {
    if (round === 1) {
      return strategy.openingOffer;
    }

    if (!buyerOffer) {
      return strategy.openingOffer;
    }

    // Calculate concession based on pattern
    const totalRounds = Math.min(config.negotiation.maxRounds, 6);
    const progressRatio = round / totalRounds;
    
    let concessionAmount: number;
    
    switch (strategy.concessionPattern) {
      case 'exponential':
        concessionAmount = (strategy.openingOffer - strategy.minimumAcceptable) * 
                          Math.pow(progressRatio, 2);
        break;
      case 'stepped':
        const step = Math.floor(progressRatio * 3);
        concessionAmount = (strategy.openingOffer - strategy.minimumAcceptable) * 
                          (step / 3);
        break;
      default: // linear
        concessionAmount = (strategy.openingOffer - strategy.minimumAcceptable) * 
                          progressRatio;
    }

    const counterOffer = strategy.openingOffer - concessionAmount;
    
    // Ensure counter offer is reasonable relative to buyer's offer
    const midpoint = (buyerOffer + counterOffer) / 2;
    const adjustedOffer = Math.max(
      strategy.minimumAcceptable,
      Math.min(counterOffer, midpoint + (counterOffer - midpoint) * 0.7)
    );

    return Math.round(adjustedOffer);
  }

  /**
   * Generate move content (message and reasoning)
   */
  private generateMoveContent(
    moveType: string,
    amount: number | undefined,
    context: NegotiationContext,
    cultural: CulturalContext,
    round: number
  ): { message: string; reasoning: string } {
    let message: string;
    let reasoning: string;

    switch (moveType) {
      case 'offer':
        message = `I can offer ${context.commodity} at ₹${amount} per ${context.quantity > 1 ? 'quintal' : 'unit'}. This is a fair price considering the current market conditions and quality.`;
        reasoning = 'Opening with a strong but reasonable offer to establish your position';
        break;

      case 'counter-offer':
        message = `I understand your position, but considering the quality and market rates, I can come down to ₹${amount}. This is the best I can do while maintaining fair margins.`;
        reasoning = 'Making a strategic concession while maintaining profitability';
        break;

      case 'question':
        message = 'What quantity are you looking to purchase? For larger quantities, we might be able to work out better terms.';
        reasoning = 'Gathering information to potentially offer volume discounts';
        break;

      case 'statement':
        message = 'The quality of this batch is exceptional - it meets all grade A standards and has been properly stored.';
        reasoning = 'Emphasizing value proposition to justify pricing';
        break;

      default:
        message = 'Let me know your thoughts on this offer.';
        reasoning = 'Keeping the conversation open for further negotiation';
    }

    // Add cultural adaptations to message
    if (cultural.respectLevel === 'high') {
      message = 'With respect, ' + message.toLowerCase();
    }

    return { message, reasoning };
  }

  /**
   * Generate expected responses
   */
  private generateExpectedResponses(
    moveType: string,
    amount: number | undefined,
    buyerOffer: number | undefined,
    cultural: CulturalContext
  ): string[] {
    const responses: string[] = [];

    switch (moveType) {
      case 'offer':
      case 'counter-offer':
        responses.push('Counter-offer with lower price');
        responses.push('Request for discount or better terms');
        responses.push('Acceptance of the offer');
        responses.push('Questions about quality or quantity');
        break;

      case 'question':
        responses.push('Information about quantity needs');
        responses.push('Discussion about terms and conditions');
        break;

      default:
        responses.push('Acknowledgment of your statement');
        responses.push('Further negotiation on price');
    }

    return responses;
  }

  /**
   * Calculate confidence level
   */
  private calculateConfidence(
    context: NegotiationContext,
    strategy: NegotiationStrategy,
    round: number
  ): number {
    let confidence = 0.8; // Base confidence

    // Adjust based on market position
    const marketDeviation = Math.abs(context.targetPrice - context.marketPrice) / context.marketPrice;
    if (marketDeviation < 0.1) confidence += 0.1;
    else if (marketDeviation > 0.2) confidence -= 0.1;

    // Adjust based on round
    if (round > 5) confidence -= 0.1; // Lower confidence in later rounds

    // Adjust based on risk level
    if (strategy.riskLevel === 'low') confidence += 0.1;
    else if (strategy.riskLevel === 'high') confidence -= 0.1;

    return Math.max(0.3, Math.min(0.95, confidence));
  }

  /**
   * Generate cultural notes
   */
  private generateCulturalNotes(cultural: CulturalContext, moveType: string): string {
    const notes: string[] = [];

    if (cultural.tradingStyle === 'relationship-based') {
      notes.push('Emphasize long-term partnership');
    }

    if (cultural.respectLevel === 'high') {
      notes.push('Use respectful language and tone');
    }

    if (moveType === 'counter-offer' && cultural.patienceExpected === 'high') {
      notes.push('Take time to explain your reasoning');
    }

    return notes.join('. ');
  }
}