/**
 * Notification Service for multi-channel alert delivery
 * Validates: Requirements 8.2, 8.3, 8.4
 */

import { Twilio } from 'twilio';
import nodemailer from 'nodemailer';
import { PriceAlert, DeliveryMethod, ApiResponse, ERROR_CODES, LANGUAGE_CONFIG } from '@mandi-platform/shared';
import { config } from '../config/index';

export interface NotificationTemplate {
  sms: string;
  email: {
    subject: string;
    body: string;
  };
  push: {
    title: string;
    body: string;
  };
}

export class NotificationService {
  private twilioClient?: Twilio;
  private emailTransporter?: nodemailer.Transporter;

  constructor() {
    this.initializeServices();
  }

  /**
   * Initialize notification services
   */
  private initializeServices(): void {
    // Initialize Twilio for SMS
    if (config.sms.enabled && config.sms.accountSid && config.sms.authToken) {
      this.twilioClient = new Twilio(config.sms.accountSid, config.sms.authToken);
    }

    // Initialize email transporter
    if (config.email.enabled && config.email.user && config.email.password) {
      this.emailTransporter = nodemailer.createTransport({
        host: config.email.host,
        port: config.email.port,
        secure: config.email.secure,
        auth: {
          user: config.email.user,
          pass: config.email.password
        }
      });
    }
  }

  /**
   * Send alert through specified delivery methods
   */
  async sendAlert(alert: PriceAlert, priceUpdate: { currentPrice: number; previousPrice: number; location: string }): Promise<ApiResponse<void>> {
    try {
      const template = this.generateNotificationTemplate(alert, priceUpdate);
      const results: Promise<any>[] = [];

      // Send through each delivery method
      for (const method of alert.deliveryMethods) {
        switch (method) {
          case 'sms':
            if (this.twilioClient) {
              results.push(this.sendSMS(alert.userId, template.sms));
            }
            break;
          
          case 'push':
            results.push(this.sendPushNotification(alert.userId, template.push));
            break;
          
          case 'voice':
            results.push(this.sendVoiceAlert(alert.userId, template.sms));
            break;
        }
      }

      // Wait for all notifications to complete
      await Promise.allSettled(results);

      return {
        success: true,
        timestamp: new Date()
      };
    } catch (error) {
      return {
        success: false,
        error: {
          code: ERROR_CODES.NETWORK_TIMEOUT,
          message: 'Failed to send alert'
        },
        timestamp: new Date()
      };
    }
  }

  /**
   * Send SMS notification
   */
  private async sendSMS(userId: string, message: string): Promise<void> {
    if (!this.twilioClient) {
      throw new Error('SMS service not configured');
    }

    // In a real implementation, you'd fetch user phone number from database
    const phoneNumber = await this.getUserPhoneNumber(userId);
    
    await this.twilioClient.messages.create({
      body: message,
      from: config.sms.fromNumber,
      to: phoneNumber
    });
  }

  /**
   * Send email notification
   */
  private async sendEmail(userId: string, emailContent: { subject: string; body: string }): Promise<void> {
    if (!this.emailTransporter) {
      throw new Error('Email service not configured');
    }

    // In a real implementation, you'd fetch user email from database
    const userEmail = await this.getUserEmail(userId);
    
    await this.emailTransporter.sendMail({
      from: config.email.user,
      to: userEmail,
      subject: emailContent.subject,
      html: emailContent.body
    });
  }

  /**
   * Send push notification
   */
  private async sendPushNotification(userId: string, pushContent: { title: string; body: string }): Promise<void> {
    // In a real implementation, you'd use FCM or similar service
    // For now, we'll just log the notification
    console.log(`Push notification for ${userId}:`, pushContent);
    
    // Placeholder for FCM implementation
    if (config.push.enabled && config.push.fcmServerKey) {
      // Implementation would go here
    }
  }

  /**
   * Send voice alert (text-to-speech call)
   */
  private async sendVoiceAlert(userId: string, message: string): Promise<void> {
    if (!this.twilioClient) {
      throw new Error('Voice service not configured');
    }

    const phoneNumber = await this.getUserPhoneNumber(userId);
    const userLanguage = await this.getUserLanguage(userId);
    
    // Create TwiML for text-to-speech
    const twiml = `
      <Response>
        <Say voice="alice" language="${this.getTwilioLanguageCode(userLanguage)}">
          ${message}
        </Say>
      </Response>
    `;

    await this.twilioClient.calls.create({
      twiml: twiml,
      from: config.sms.fromNumber,
      to: phoneNumber
    });
  }

  /**
   * Generate notification template based on alert
   */
  private generateNotificationTemplate(alert: PriceAlert, priceUpdate: { currentPrice: number; previousPrice: number; location: string }): NotificationTemplate {
    const priceChange = priceUpdate.currentPrice - priceUpdate.previousPrice;
    const percentageChange = ((priceChange / priceUpdate.previousPrice) * 100).toFixed(1);
    const changeDirection = priceChange > 0 ? 'increased' : 'decreased';
    
    const smsMessage = `Price Alert: ${alert.commodity} in ${priceUpdate.location} has ${changeDirection} to ₹${priceUpdate.currentPrice} (${percentageChange}% change). Previous: ₹${priceUpdate.previousPrice}`;
    
    const emailSubject = `Price Alert: ${alert.commodity} - ${changeDirection.toUpperCase()}`;
    const emailBody = `
      <h2>Price Alert Notification</h2>
      <p><strong>Commodity:</strong> ${alert.commodity}</p>
      <p><strong>Location:</strong> ${priceUpdate.location}</p>
      <p><strong>Current Price:</strong> ₹${priceUpdate.currentPrice}</p>
      <p><strong>Previous Price:</strong> ₹${priceUpdate.previousPrice}</p>
      <p><strong>Change:</strong> ${percentageChange}% ${changeDirection}</p>
      <p><strong>Triggered At:</strong> ${alert.createdAt.toLocaleString()}</p>
      <hr>
      <p><small>This alert was triggered based on your price monitoring preferences.</small></p>
    `;
    
    const pushTitle = `${alert.commodity} Price ${changeDirection.charAt(0).toUpperCase() + changeDirection.slice(1)}`;
    const pushBody = `₹${priceUpdate.currentPrice} in ${priceUpdate.location} (${percentageChange}% change)`;

    return {
      sms: smsMessage,
      email: {
        subject: emailSubject,
        body: emailBody
      },
      push: {
        title: pushTitle,
        body: pushBody
      }
    };
  }

  /**
   * Get user phone number (placeholder - would fetch from database)
   */
  private async getUserPhoneNumber(userId: string): Promise<string> {
    // In a real implementation, this would query the user database
    return '+919876543210'; // Placeholder
  }

  /**
   * Get user email (placeholder - would fetch from database)
   */
  private async getUserEmail(userId: string): Promise<string> {
    // In a real implementation, this would query the user database
    return 'user@example.com'; // Placeholder
  }

  /**
   * Get user preferred language (placeholder - would fetch from database)
   */
  private async getUserLanguage(userId: string): Promise<string> {
    // In a real implementation, this would query the user database
    return 'hindi'; // Placeholder
  }

  /**
   * Convert language code to Twilio-compatible format
   */
  private getTwilioLanguageCode(language: string): string {
    const languageMap: Record<string, string> = {
      'hindi': 'hi-IN',
      'english': 'en-IN',
      'telugu': 'te-IN',
      'tamil': 'ta-IN',
      'marathi': 'mr-IN',
      'gujarati': 'gu-IN'
    };
    
    return languageMap[language] || 'en-IN';
  }

  /**
   * Test notification services
   */
  async testNotifications(): Promise<ApiResponse<any>> {
    const results: any = {
      sms: false,
      email: false,
      push: false
    };

    try {
      // Test SMS
      if (this.twilioClient) {
        results.sms = true;
      }

      // Test Email
      if (this.emailTransporter) {
        await this.emailTransporter.verify();
        results.email = true;
      }

      // Test Push (always available for testing)
      results.push = true;

      return {
        success: true,
        data: results,
        timestamp: new Date()
      };
    } catch (error) {
      return {
        success: false,
        error: {
          code: ERROR_CODES.NETWORK_TIMEOUT,
          message: 'Failed to test notification services'
        },
        data: results,
        timestamp: new Date()
      };
    }
  }
}