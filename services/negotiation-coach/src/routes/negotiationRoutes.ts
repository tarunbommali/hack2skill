/**
 * Negotiation Coach API Routes
 * Validates: Requirements 4.1, 4.2, 4.3, 4.4, 4.6
 */

import { Router, Request, Response } from 'express';
import { StrategyEngine } from '../services/strategyEngine';
import { SessionManager } from '../services/sessionManager';
import { NegotiationContext } from '../models/negotiationModels';

const router = Router();
const strategyEngine = new StrategyEngine();
const sessionManager = new SessionManager();

/**
 * POST /negotiation/start-session
 * Start a new negotiation session
 */
router.post('/start-session', async (req: Request, res: Response) => {
  try {
    const {
      userId,
      commodity,
      quantity,
      basePrice,
      targetPrice,
      marketPrice,
      userType,
      location,
      language = 'hindi'
    } = req.body;

    // Validate required fields
    if (!userId || !commodity || !quantity || !basePrice || !targetPrice || !location) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'MISSING_PARAMETERS',
          message: 'Required fields: userId, commodity, quantity, basePrice, targetPrice, location'
        },
        timestamp: new Date()
      });
    }

    // Create negotiation context
    const context: NegotiationContext = {
      commodity,
      quantity: parseFloat(quantity),
      basePrice: parseFloat(basePrice),
      targetPrice: parseFloat(targetPrice),
      marketPrice: parseFloat(marketPrice || targetPrice),
      userType: userType || 'farmer',
      location,
      season: new Date().getMonth() < 6 ? 'summer' : 'winter',
      language
    };

    // Generate strategy
    const strategy = strategyEngine.generateStrategy(context);

    // Create session
    const session = await sessionManager.createSession(userId, context, strategy);

    // Generate first move
    const firstMove = strategyEngine.generateNextMove(context, strategy, []);

    res.json({
      success: true,
      data: {
        sessionId: session.sessionId,
        strategy: {
          approach: strategy.approach,
          openingOffer: strategy.openingOffer,
          riskLevel: strategy.riskLevel,
          culturalAdaptations: strategy.culturalAdaptations
        },
        firstMove: {
          type: firstMove.type,
          amount: firstMove.amount,
          message: firstMove.message,
          reasoning: firstMove.reasoning,
          confidence: firstMove.confidence,
          culturalNotes: firstMove.culturalNotes
        }
      },
      timestamp: new Date()
    });

  } catch (error: any) {
    console.error('[NegotiationRoutes] Error in POST /start-session:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to start negotiation session'
      },
      timestamp: new Date()
    });
  }
});

/**
 * POST /negotiation/get-advice
 * Get negotiation advice for buyer's offer
 */
router.post('/get-advice', async (req: Request, res: Response) => {
  try {
    const { sessionId, buyerOffer, buyerMessage } = req.body;

    if (!sessionId || buyerOffer === undefined) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'MISSING_PARAMETERS',
          message: 'sessionId and buyerOffer are required'
        },
        timestamp: new Date()
      });
    }

    // Get session
    const session = await sessionManager.getSession(sessionId);
    if (!session) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'SESSION_NOT_FOUND',
          message: 'Negotiation session not found'
        },
        timestamp: new Date()
      });
    }

    // Analyze the offer
    const analysis = strategyEngine.analyzeOffer(
      parseFloat(buyerOffer),
      session.context,
      session.strategy
    );

    // Generate next move
    const nextMove = strategyEngine.generateNextMove(
      session.context,
      session.strategy,
      session.moves,
      parseFloat(buyerOffer)
    );

    // Update session with buyer's move and our response
    await sessionManager.addMove(sessionId, {
      moveId: `buyer_${Date.now()}`,
      type: 'offer',
      amount: parseFloat(buyerOffer),
      message: buyerMessage || `Buyer offered ₹${buyerOffer}`,
      reasoning: 'Buyer offer',
      expectedResponse: [],
      confidence: 1.0
    });

    await sessionManager.addMove(sessionId, nextMove);

    res.json({
      success: true,
      data: {
        analysis: {
          recommendation: analysis.recommendation,
          reasoning: analysis.reasoning,
          warnings: analysis.warnings,
          suggestedCounter: analysis.suggestedCounter
        },
        nextMove: {
          type: nextMove.type,
          amount: nextMove.amount,
          message: nextMove.message,
          reasoning: nextMove.reasoning,
          confidence: nextMove.confidence,
          culturalNotes: nextMove.culturalNotes
        },
        sessionStatus: {
          currentRound: session.currentRound + 1,
          totalMoves: session.moves.length + 2
        }
      },
      timestamp: new Date()
    });

  } catch (error: any) {
    console.error('[NegotiationRoutes] Error in POST /get-advice:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to get negotiation advice'
      },
      timestamp: new Date()
    });
  }
});

/**
 * GET /negotiation/session/:sessionId
 * Get negotiation session details
 */
router.get('/session/:sessionId', async (req: Request, res: Response) => {
  try {
    const { sessionId } = req.params;

    const session = await sessionManager.getSession(sessionId);
    if (!session) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'SESSION_NOT_FOUND',
          message: 'Negotiation session not found'
        },
        timestamp: new Date()
      });
    }

    res.json({
      success: true,
      data: {
        sessionId: session.sessionId,
        status: session.status,
        context: session.context,
        strategy: {
          approach: session.strategy.approach,
          riskLevel: session.strategy.riskLevel,
          culturalAdaptations: session.strategy.culturalAdaptations
        },
        progress: {
          currentRound: session.currentRound,
          totalMoves: session.moves.length,
          startTime: session.startTime,
          lastActivity: session.lastActivity
        },
        outcome: session.outcome
      },
      timestamp: new Date()
    });

  } catch (error: any) {
    console.error('[NegotiationRoutes] Error in GET /session/:sessionId:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to get session details'
      },
      timestamp: new Date()
    });
  }
});

/**
 * POST /negotiation/end-session
 * End negotiation session with outcome
 */
router.post('/end-session', async (req: Request, res: Response) => {
  try {
    const { sessionId, finalPrice, success, satisfaction, notes } = req.body;

    if (!sessionId) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'MISSING_PARAMETERS',
          message: 'sessionId is required'
        },
        timestamp: new Date()
      });
    }

    const outcome = {
      finalPrice: finalPrice ? parseFloat(finalPrice) : undefined,
      success: success === true,
      satisfaction: satisfaction ? parseInt(satisfaction) : 5,
      notes: notes || 'Session ended'
    };

    const session = await sessionManager.endSession(sessionId, outcome);

    res.json({
      success: true,
      data: {
        sessionId,
        outcome,
        summary: {
          totalRounds: session.currentRound,
          totalMoves: session.moves.length,
          duration: Date.now() - session.startTime.getTime(),
          finalPrice: outcome.finalPrice,
          success: outcome.success
        }
      },
      timestamp: new Date()
    });

  } catch (error: any) {
    console.error('[NegotiationRoutes] Error in POST /end-session:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to end negotiation session'
      },
      timestamp: new Date()
    });
  }
});

/**
 * GET /negotiation/phrases/:language
 * Get negotiation phrases in specific language
 */
router.get('/phrases/:language', async (req: Request, res: Response) => {
  try {
    const { language } = req.params;
    const { situation } = req.query;

    const phrases = await sessionManager.getNegotiationPhrases(language, situation as string);

    res.json({
      success: true,
      data: {
        language,
        situation: situation || 'general',
        phrases
      },
      timestamp: new Date()
    });

  } catch (error: any) {
    console.error('[NegotiationRoutes] Error in GET /phrases/:language:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to get negotiation phrases'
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
    const stats = sessionManager.getStats();

    res.json({
      success: true,
      data: {
        status: 'healthy',
        stats: {
          activeSessions: stats.activeSessions,
          totalSessions: stats.totalSessions,
          cacheSize: stats.cacheSize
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

export default router;