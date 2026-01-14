/**
 * SMS Notification Service using Africa's Talking API
 * Sends SMS notifications for payment success/failure events
 */

import axios from "axios";

export interface SMSConfig {
  apiKey: string;
  username: string;
  from: string;
  enabled: boolean;
}

export interface SendSMSRequest {
  to: string[];
  message: string;
}

export interface SMSResponse {
  success: boolean;
  messageId?: string;
  error?: string;
  recipients?: number;
}

/**
 * Load SMS configuration from environment variables
 */
export function loadSMSConfig(): SMSConfig {
  const apiKey = process.env.AFRICASTALKING_API_KEY || "";
  const username = process.env.AFRICASTALKING_USERNAME || "sandbox";
  const from = process.env.AFRICASTALKING_FROM || "VIPERTECHS";
  const enabled = process.env.SMS_NOTIFICATIONS_ENABLED === "true";

  if (!apiKey && enabled) {
    console.warn("[SMS] Warning: Africa's Talking API key not set. SMS notifications disabled.");
  }

  return {
    apiKey,
    username,
    from,
    enabled,
  };
}

/**
 * SMS Service for sending notifications via Africa's Talking
 */
class SMSService {
  private config: SMSConfig;
  private baseUrl = "https://api.africastalking.com/version1/messaging";

  constructor() {
    this.config = loadSMSConfig();
  }

  /**
   * Send SMS to one or more recipients
   */
  async sendSMS(request: SendSMSRequest): Promise<SMSResponse> {
    if (!this.config.enabled) {
      console.log("[SMS] SMS notifications disabled, skipping send");
      return {
        success: false,
        error: "SMS notifications are disabled",
      };
    }

    if (!this.config.apiKey) {
      console.error("[SMS] API key not configured");
      return {
        success: false,
        error: "SMS service not configured",
      };
    }

    try {
      const response = await axios.post(
        this.baseUrl,
        new URLSearchParams({
          username: this.config.username,
          to: request.to.join(","),
          message: request.message,
          from: this.config.from,
        }),
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            apiKey: this.config.apiKey,
            Accept: "application/json",
          },
          timeout: 10000,
        }
      );

      if (response.data.SMSMessageData?.Recipients?.length > 0) {
        const recipient = response.data.SMSMessageData.Recipients[0];
        
        if (recipient.statusCode === 101 || recipient.statusCode === 102) {
          console.log("[SMS] Message sent successfully:", {
            messageId: recipient.messageId,
            cost: recipient.cost,
            status: recipient.status,
          });

          return {
            success: true,
            messageId: recipient.messageId,
            recipients: response.data.SMSMessageData.Recipients.length,
          };
        } else {
          console.error("[SMS] Failed to send message:", recipient.status);
          return {
            success: false,
            error: recipient.status,
          };
        }
      }

      return {
        success: false,
        error: "No recipients in response",
      };
    } catch (error) {
      console.error("[SMS] Error sending SMS:", error);
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  /**
   * Send payment success notification
   */
  async sendPaymentSuccessNotification(
    phoneNumber: string,
    amount: number,
    transactionId: string,
    merchantName: string = "VIPERTECHS"
  ): Promise<SMSResponse> {
    const message = `Payment successful! ${merchantName} received KES ${amount.toFixed(2)}. Transaction ID: ${transactionId}. Thank you for your payment.`;

    return this.sendSMS({
      to: [phoneNumber],
      message,
    });
  }

  /**
   * Send payment failure notification
   */
  async sendPaymentFailureNotification(
    phoneNumber: string,
    amount: number,
    transactionId: string,
    reason?: string
  ): Promise<SMSResponse> {
    const message = `Payment failed for KES ${amount.toFixed(2)}. Transaction ID: ${transactionId}.${reason ? ` Reason: ${reason}` : ""} Please try again or contact support.`;

    return this.sendSMS({
      to: [phoneNumber],
      message,
    });
  }

  /**
   * Send custom notification
   */
  async sendCustomNotification(phoneNumber: string, message: string): Promise<SMSResponse> {
    return this.sendSMS({
      to: [phoneNumber],
      message,
    });
  }

  /**
   * Reload configuration (useful for testing)
   */
  reloadConfig(): void {
    this.config = loadSMSConfig();
  }

  /**
   * Check if SMS service is enabled and configured
   */
  isConfigured(): boolean {
    return this.config.enabled && !!this.config.apiKey;
  }
}

// Export singleton instance
export const smsService = new SMSService();

/**
 * Helper function to validate phone number format for SMS
 */
export function validateSMSPhoneNumber(phone: string): boolean {
  // Africa's Talking expects phone numbers in international format
  // E.164 format: +[country code][number]
  const e164Regex = /^\+[1-9]\d{1,14}$/;
  return e164Regex.test(phone);
}
