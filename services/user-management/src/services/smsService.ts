/**
 * SMS Service for OTP delivery using Twilio
 * Validates: Requirements 7.1, 8.2
 */

import { Twilio } from 'twilio';
import { ApiResponse, ERROR_CODES } from '@mandi-platform/shared';
import { config } from '../config/index';

export class SMSService {
  private client: Twilio | null = null;

  constructor() {
    if (config.sms.enabled && config.sms.accountSid && config.sms.authToken) {
      this.client = new Twilio(config.sms.accountSid, config.sms.authToken);
    } else {
      console.warn('[SMSService] SMS not configured - using mock mode');
    }
  }

  /**
   * Send OTP via SMS
   */
  async sendOTP(
    phoneNumber: string,
    otp: string,
    purpose: 'registration' | 'login' | 'password_reset'
  ): Promise<ApiResponse<{ messageSid?: string }>> {
    try {
      const message = this.formatOTPMessage(otp, purpose);

      if (!this.client) {
        // Mock mode for development
        console.log(`[SMSService] Mock SMS to ${phoneNumber}: ${message}`);
        return {
          success: true,
          data: { messageSid: 'mock_message_id' },
          timestamp: new Date()
        };
      }

      const result = await this.client.messages.create({
        body: message,
        from: config.sms.fromNumber,
        to: phoneNumber
      });

      return {
        success: true,
        data: { messageSid: result.sid },
        timestamp: new Date()
      };

    } catch (error: any) {
      console.error('[SMSService] Error sending SMS:', error);
      
      return {
        success: false,
        error: {
          code: ERROR_CODES.NETWORK_TIMEOUT,
          message: 'Failed to send SMS',
          details: { originalError: error.message }
        },
        timestamp: new Date()
      };
    }
  }

  /**
   * Send price alert via SMS
   */
  async sendPriceAlert(
    phoneNumber: string,
    commodity: string,
    price: number,
    market: string,
    language: string = 'english'
  ): Promise<ApiResponse<{ messageSid?: string }>> {
    try {
      const message = this.formatPriceAlertMessage(commodity, price, market, language);

      if (!this.client) {
        // Mock mode for development
        console.log(`[SMSService] Mock price alert to ${phoneNumber}: ${message}`);
        return {
          success: true,
          data: { messageSid: 'mock_alert_id' },
          timestamp: new Date()
        };
      }

      const result = await this.client.messages.create({
        body: message,
        from: config.sms.fromNumber,
        to: phoneNumber
      });

      return {
        success: true,
        data: { messageSid: result.sid },
        timestamp: new Date()
      };

    } catch (error: any) {
      console.error('[SMSService] Error sending price alert:', error);
      
      return {
        success: false,
        error: {
          code: ERROR_CODES.NETWORK_TIMEOUT,
          message: 'Failed to send price alert'
        },
        timestamp: new Date()
      };
    }
  }

  /**
   * Send notification via SMS
   */
  async sendNotification(
    phoneNumber: string,
    message: string
  ): Promise<ApiResponse<{ messageSid?: string }>> {
    try {
      if (!this.client) {
        // Mock mode for development
        console.log(`[SMSService] Mock notification to ${phoneNumber}: ${message}`);
        return {
          success: true,
          data: { messageSid: 'mock_notification_id' },
          timestamp: new Date()
        };
      }

      const result = await this.client.messages.create({
        body: message,
        from: config.sms.fromNumber,
        to: phoneNumber
      });

      return {
        success: true,
        data: { messageSid: result.sid },
        timestamp: new Date()
      };

    } catch (error: any) {
      console.error('[SMSService] Error sending notification:', error);
      
      return {
        success: false,
        error: {
          code: ERROR_CODES.NETWORK_TIMEOUT,
          message: 'Failed to send notification'
        },
        timestamp: new Date()
      };
    }
  }

  /**
   * Format OTP message based on purpose
   */
  private formatOTPMessage(otp: string, purpose: string): string {
    const messages = {
      registration: `Welcome to Mandi Platform! Your registration OTP is: ${otp}. Valid for 10 minutes. Do not share this code.`,
      login: `Your Mandi Platform login OTP is: ${otp}. Valid for 10 minutes. Do not share this code.`,
      password_reset: `Your Mandi Platform password reset OTP is: ${otp}. Valid for 10 minutes. Do not share this code.`
    };

    return messages[purpose as keyof typeof messages] || messages.login;
  }

  /**
   * Format price alert message with multilingual support
   */
  private formatPriceAlertMessage(
    commodity: string,
    price: number,
    market: string,
    language: string
  ): string {
    const templates = {
      english: `Price Alert: ${commodity} is now ₹${price}/quintal at ${market}. Check the app for more details.`,
      hindi: `मूल्य अलर्ट: ${commodity} अब ${market} में ₹${price}/क्विंटल है। अधिक जानकारी के लिए ऐप देखें।`,
      telugu: `ధర హెచ్చరిక: ${commodity} ఇప్పుడు ${market}లో ₹${price}/క్వింటల్. మరిన్ని వివరాలకు యాప్ చూడండి।`,
      tamil: `விலை எச்சரிக்கை: ${commodity} இப்போது ${market}இல் ₹${price}/குவிண்டல். மேலும் விவரங்களுக்கு ஆப்பைப் பார்க்கவும்।`,
      marathi: `किंमत सूचना: ${commodity} आता ${market} येथे ₹${price}/क्विंटल आहे। अधिक तपशीलांसाठी अॅप पहा।`,
      gujarati: `કિંમત ચેતવણી: ${commodity} હવે ${market}માં ₹${price}/ક્વિન્ટલ છે. વધુ વિગતો માટે એપ જુઓ।`
    };

    return templates[language as keyof typeof templates] || templates.english;
  }

  /**
   * Check SMS service health
   */
  async healthCheck(): Promise<ApiResponse<{ status: string; provider: string }>> {
    try {
      if (!this.client) {
        return {
          success: true,
          data: {
            status: 'mock_mode',
            provider: 'development'
          },
          timestamp: new Date()
        };
      }

      // Try to fetch account info to verify connection
      const account = await this.client.api.accounts(config.sms.accountSid).fetch();
      
      return {
        success: true,
        data: {
          status: account.status,
          provider: 'twilio'
        },
        timestamp: new Date()
      };

    } catch (error: any) {
      return {
        success: false,
        error: {
          code: ERROR_CODES.NETWORK_TIMEOUT,
          message: 'SMS service health check failed'
        },
        timestamp: new Date()
      };
    }
  }
}