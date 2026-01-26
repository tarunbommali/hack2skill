/**
 * Alert Processing Service
 * Validates: Requirements 8.1, 8.2, 8.3, 8.4, 8.5
 */

import cron from 'node-cron';
import { PriceAlert, AlertCondition, DeliveryMethod, ApiResponse, ERROR_CODES, PRICE_THRESHOLDS } from '@mandi-platform/shared';
import { NotificationService } from './notificationService';
import { TrendAnalyzer } from './trendAnalyzer';
import { config } from '../config/index';

export interface AlertRule {
  id: string;
  userId: string;
  commodity: string;
  location: string;
  condition: AlertCondition;
  threshold: number;
  deliveryMethods: DeliveryMethod[];
  isActive: boolean;
  createdAt: Date;
  lastTriggered?: Date;
}

export interface PriceUpdate {
  commodity: string;
  location: string;
  currentPrice: number;
  previousPrice: number;
  timestamp: Date;
  source: string;
}

export class AlertProcessor {
  private notificationService: NotificationService;
  private trendAnalyzer: TrendAnalyzer;
  private activeRules: Map<string, AlertRule> = new Map();
  private processingQueue: PriceUpdate[] = [];

  constructor() {
    this.notificationService = new NotificationService();
    this.trendAnalyzer = new TrendAnalyzer();
    this.initializeCronJobs();
  }

  /**
   * Initialize scheduled jobs for alert processing
   */
  private initializeCronJobs(): void {
    // Process alerts every minute
    cron.schedule('* * * * *', () => {
      this.processAlertQueue();
    });

    // Analyze market trends every 15 minutes
    cron.schedule('*/15 * * * *', () => {
      this.analyzeTrends();
    });

    // Cleanup old alerts daily at midnight
    cron.schedule('0 0 * * *', () => {
      this.cleanupOldAlerts();
    });
  }

  /**
   * Add alert rule for monitoring
   */
  async addAlertRule(rule: Omit<AlertRule, 'id' | 'createdAt'>): Promise<ApiResponse<AlertRule>> {
    try {
      const alertRule: AlertRule = {
        ...rule,
        id: this.generateAlertId(),
        createdAt: new Date()
      };

      // Validate alert rule
      const validation = this.validateAlertRule(alertRule);
      if (!validation.isValid) {
        return {
          success: false,
          error: {
            code: ERROR_CODES.INVALID_PRICE_DATA,
            message: validation.error || 'Invalid alert rule'
          },
          timestamp: new Date()
        };
      }

      this.activeRules.set(alertRule.id, alertRule);

      return {
        success: true,
        data: alertRule,
        timestamp: new Date()
      };
    } catch (error) {
      return {
        success: false,
        error: {
          code: ERROR_CODES.INSUFFICIENT_DATA,
          message: 'Failed to create alert rule'
        },
        timestamp: new Date()
      };
    }
  }

  /**
   * Remove alert rule
   */
  async removeAlertRule(ruleId: string): Promise<ApiResponse<void>> {
    try {
      if (!this.activeRules.has(ruleId)) {
        return {
          success: false,
          error: {
            code: ERROR_CODES.INSUFFICIENT_DATA,
            message: 'Alert rule not found'
          },
          timestamp: new Date()
        };
      }

      this.activeRules.delete(ruleId);

      return {
        success: true,
        timestamp: new Date()
      };
    } catch (error) {
      return {
        success: false,
        error: {
          code: ERROR_CODES.INSUFFICIENT_DATA,
          message: 'Failed to remove alert rule'
        },
        timestamp: new Date()
      };
    }
  }

  /**
   * Process price update and check for alert triggers
   */
  async processPriceUpdate(update: PriceUpdate): Promise<void> {
    this.processingQueue.push(update);
    
    // Process immediately if queue is getting large
    if (this.processingQueue.length >= config.alerts.batchSize) {
      await this.processAlertQueue();
    }
  }

  /**
   * Process queued price updates
   */
  private async processAlertQueue(): Promise<void> {
    if (this.processingQueue.length === 0) return;

    const updates = this.processingQueue.splice(0, config.alerts.batchSize);
    
    for (const update of updates) {
      await this.checkAlertTriggers(update);
    }
  }

  /**
   * Check if price update triggers any alerts
   */
  private async checkAlertTriggers(update: PriceUpdate): Promise<void> {
    const relevantRules = Array.from(this.activeRules.values()).filter(rule =>
      rule.isActive &&
      rule.commodity === update.commodity &&
      rule.location === update.location
    );

    for (const rule of relevantRules) {
      const shouldTrigger = this.evaluateAlertCondition(rule, update);
      
      if (shouldTrigger) {
        await this.triggerAlert(rule, update);
      }
    }
  }

  /**
   * Evaluate if alert condition is met
   */
  private evaluateAlertCondition(rule: AlertRule, update: PriceUpdate): boolean {
    const priceChange = update.currentPrice - update.previousPrice;
    const percentageChange = (priceChange / update.previousPrice) * 100;

    switch (rule.condition) {
      case 'above':
        return update.currentPrice > rule.threshold;
      
      case 'below':
        return update.currentPrice < rule.threshold;
      
      default:
        return false;
    }
  }

  /**
   * Trigger alert notification
   */
  private async triggerAlert(rule: AlertRule, update: PriceUpdate): Promise<void> {
    try {
      // Check cooldown period (don't spam alerts)
      if (rule.lastTriggered) {
        const timeSinceLastAlert = Date.now() - rule.lastTriggered.getTime();
        const cooldownPeriod = 30 * 60 * 1000; // 30 minutes
        
        if (timeSinceLastAlert < cooldownPeriod) {
          return;
        }
      }

      const alert: PriceAlert = {
        alertId: this.generateAlertId(),
        userId: rule.userId,
        commodity: update.commodity,
        targetPrice: update.currentPrice,
        condition: rule.condition,
        markets: [update.location],
        isActive: true,
        deliveryMethods: rule.deliveryMethods,
        language: 'hindi', // Default, should be fetched from user preferences
        createdAt: new Date(),
        lastTriggered: new Date()
      };

      // Send notifications
      await this.notificationService.sendAlert(alert, update);

      // Update rule's last triggered time
      rule.lastTriggered = new Date();
      this.activeRules.set(rule.id, rule);

    } catch (error) {
      console.error('Failed to trigger alert:', error);
    }
  }

  /**
   * Analyze market trends and generate trend alerts
   */
  private async analyzeTrends(): Promise<void> {
    try {
      const trends = await this.trendAnalyzer.analyzeMarketTrends();
      
      for (const trend of trends) {
        if (trend.significance > 0.8) { // High significance threshold
          await this.generateTrendAlert(trend);
        }
      }
    } catch (error) {
      console.error('Failed to analyze trends:', error);
    }
  }

  /**
   * Generate trend-based alert
   */
  private async generateTrendAlert(trend: any): Promise<void> {
    // Find users interested in this commodity/location
    const interestedRules = Array.from(this.activeRules.values()).filter(rule =>
      rule.commodity === trend.commodity &&
      rule.location === trend.location
    );

    for (const rule of interestedRules) {
      const trendAlert: PriceAlert = {
        alertId: this.generateAlertId(),
        userId: rule.userId,
        commodity: trend.commodity,
        targetPrice: trend.currentPrice,
        condition: 'above',
        markets: [trend.location],
        isActive: true,
        deliveryMethods: rule.deliveryMethods,
        language: 'hindi', // Default
        createdAt: new Date(),
        lastTriggered: new Date()
      };

      const priceUpdate: PriceUpdate = {
        commodity: trend.commodity,
        location: trend.location,
        currentPrice: trend.currentPrice,
        previousPrice: trend.previousPrice,
        timestamp: new Date(),
        source: 'trend_analysis'
      };

      await this.notificationService.sendAlert(trendAlert, priceUpdate);
    }
  }

  /**
   * Cleanup old alerts and inactive rules
   */
  private cleanupOldAlerts(): void {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    
    // Remove old inactive rules
    for (const [id, rule] of this.activeRules.entries()) {
      if (!rule.isActive && rule.createdAt < thirtyDaysAgo) {
        this.activeRules.delete(id);
      }
    }
  }

  /**
   * Validate alert rule
   */
  private validateAlertRule(rule: AlertRule): { isValid: boolean; error?: string } {
    if (!rule.userId || !rule.commodity || !rule.location) {
      return { isValid: false, error: 'Missing required fields' };
    }

    if (rule.threshold <= 0) {
      return { isValid: false, error: 'Threshold must be positive' };
    }

    if (rule.deliveryMethods.length === 0) {
      return { isValid: false, error: 'At least one delivery method required' };
    }

    return { isValid: true };
  }

  /**
   * Generate unique alert ID
   */
  private generateAlertId(): string {
    return `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Get active alert rules for a user
   */
  getUserAlertRules(userId: string): AlertRule[] {
    return Array.from(this.activeRules.values()).filter(rule => rule.userId === userId);
  }

  /**
   * Get alert statistics
   */
  getAlertStats(): { totalRules: number; activeRules: number; queueSize: number } {
    const totalRules = this.activeRules.size;
    const activeRules = Array.from(this.activeRules.values()).filter(rule => rule.isActive).length;
    
    return {
      totalRules,
      activeRules,
      queueSize: this.processingQueue.length
    };
  }
}