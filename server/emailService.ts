/**
 * Email notification service for payment confirmations and alerts
 */

export interface EmailTemplate {
  subject: string;
  html: string;
  text: string;
}

export interface PaymentNotification {
  merchantEmail: string;
  merchantName: string;
  transactionId: string;
  amount: number;
  phoneNumber: string;
  network: "mpesa" | "airtel";
  timestamp: Date;
  status: "success" | "failed";
  failureReason?: string;
}

/**
 * Generate payment success email template
 */
export function generatePaymentSuccessEmail(
  notification: PaymentNotification
): EmailTemplate {
  const formattedAmount = notification.amount.toLocaleString("en-KE", {
    style: "currency",
    currency: "KES",
  });

  const formattedDate = notification.timestamp.toLocaleString("en-KE", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const networkName =
    notification.network === "mpesa" ? "M-Pesa (Safaricom)" : "Airtel Money";

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 8px 8px 0 0; }
    .header h1 { margin: 0; font-size: 24px; }
    .content { background: #f9f9f9; padding: 20px; border: 1px solid #ddd; border-radius: 0 0 8px 8px; }
    .success-badge { display: inline-block; background: #10b981; color: white; padding: 8px 16px; border-radius: 4px; font-weight: bold; margin-bottom: 20px; }
    .details { background: white; padding: 15px; border-radius: 4px; margin: 15px 0; }
    .detail-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #eee; }
    .detail-row:last-child { border-bottom: none; }
    .detail-label { font-weight: bold; color: #666; }
    .detail-value { color: #333; }
    .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
    .button { display: inline-block; background: #667eea; color: white; padding: 12px 24px; border-radius: 4px; text-decoration: none; margin-top: 15px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>✓ Payment Received</h1>
    </div>
    <div class="content">
      <div class="success-badge">PAYMENT CONFIRMED</div>
      
      <p>Hi ${notification.merchantName},</p>
      
      <p>Great news! Your payment request has been successfully processed. Here are the details:</p>
      
      <div class="details">
        <div class="detail-row">
          <span class="detail-label">Transaction ID:</span>
          <span class="detail-value">${notification.transactionId}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Amount:</span>
          <span class="detail-value">${formattedAmount}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Customer Phone:</span>
          <span class="detail-value">${notification.phoneNumber}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Payment Method:</span>
          <span class="detail-value">${networkName}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Time:</span>
          <span class="detail-value">${formattedDate}</span>
        </div>
      </div>
      
      <p>The funds will be settled to your account within 24 hours.</p>
      
      <a href="https://vipertechs.manus.space/dashboard" class="button">View Dashboard</a>
      
      <div class="footer">
        <p>This is an automated message from VIPERTECHS Payment Platform. Please do not reply to this email.</p>
        <p>Copyright 2025 VIPERTECHS. All rights reserved.</p>
      </div>
    </div>
  </div>
</body>
</html>
  `;

  const text = `
Payment Received - VIPERTECHS

Hi ${notification.merchantName},

Great news! Your payment request has been successfully processed.

Transaction Details:
- Transaction ID: ${notification.transactionId}
- Amount: ${formattedAmount}
- Customer Phone: ${notification.phoneNumber}
- Payment Method: ${networkName}
- Time: ${formattedDate}

The funds will be settled to your account within 24 hours.

View your dashboard: https://vipertechs.manus.space/dashboard

---
This is an automated message from VIPERTECHS Payment Platform.
Copyright 2025 VIPERTECHS. All rights reserved.
  `;

  return {
    subject: `Payment Received: ${formattedAmount} from ${notification.phoneNumber}`,
    html,
    text,
  };
}

/**
 * Generate payment failed email template
 */
export function generatePaymentFailedEmail(
  notification: PaymentNotification
): EmailTemplate {
  const formattedAmount = notification.amount.toLocaleString("en-KE", {
    style: "currency",
    currency: "KES",
  });

  const formattedDate = notification.timestamp.toLocaleString("en-KE", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const networkName =
    notification.network === "mpesa" ? "M-Pesa (Safaricom)" : "Airtel Money";

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); color: white; padding: 20px; border-radius: 8px 8px 0 0; }
    .header h1 { margin: 0; font-size: 24px; }
    .content { background: #f9f9f9; padding: 20px; border: 1px solid #ddd; border-radius: 0 0 8px 8px; }
    .alert-badge { display: inline-block; background: #ef4444; color: white; padding: 8px 16px; border-radius: 4px; font-weight: bold; margin-bottom: 20px; }
    .details { background: white; padding: 15px; border-radius: 4px; margin: 15px 0; }
    .detail-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #eee; }
    .detail-row:last-child { border-bottom: none; }
    .detail-label { font-weight: bold; color: #666; }
    .detail-value { color: #333; }
    .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
    .button { display: inline-block; background: #667eea; color: white; padding: 12px 24px; border-radius: 4px; text-decoration: none; margin-top: 15px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>✗ Payment Failed</h1>
    </div>
    <div class="content">
      <div class="alert-badge">PAYMENT FAILED</div>
      
      <p>Hi ${notification.merchantName},</p>
      
      <p>Unfortunately, the payment request could not be processed. Here are the details:</p>
      
      <div class="details">
        <div class="detail-row">
          <span class="detail-label">Transaction ID:</span>
          <span class="detail-value">${notification.transactionId}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Amount:</span>
          <span class="detail-value">${formattedAmount}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Customer Phone:</span>
          <span class="detail-value">${notification.phoneNumber}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Payment Method:</span>
          <span class="detail-value">${networkName}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Reason:</span>
          <span class="detail-value">${notification.failureReason || "Unknown error"}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Time:</span>
          <span class="detail-value">${formattedDate}</span>
        </div>
      </div>
      
      <p>You may retry sending the payment request or contact the customer to resolve the issue.</p>
      
      <a href="https://vipertechs.manus.space/transactions" class="button">View Transactions</a>
      
      <div class="footer">
        <p>This is an automated message from VIPERTECHS Payment Platform. Please do not reply to this email.</p>
        <p>Copyright 2025 VIPERTECHS. All rights reserved.</p>
      </div>
    </div>
  </div>
</body>
</html>
  `;

  const text = `
Payment Failed - VIPERTECHS

Hi ${notification.merchantName},

Unfortunately, the payment request could not be processed.

Transaction Details:
- Transaction ID: ${notification.transactionId}
- Amount: ${formattedAmount}
- Customer Phone: ${notification.phoneNumber}
- Payment Method: ${networkName}
- Reason: ${notification.failureReason || "Unknown error"}
- Time: ${formattedDate}

You may retry sending the payment request or contact the customer to resolve the issue.

View your transactions: https://vipertechs.manus.space/transactions

---
This is an automated message from VIPERTECHS Payment Platform.
Copyright 2025 VIPERTECHS. All rights reserved.
  `;

  return {
    subject: `Payment Failed: ${formattedAmount} from ${notification.phoneNumber}`,
    html,
    text,
  };
}

/**
 * Mock email sending function (in production, integrate with SendGrid/Mailgun)
 */
export async function sendEmail(
  to: string,
  template: EmailTemplate
): Promise<boolean> {
  try {
    // In production, this would call SendGrid or Mailgun API
    // For now, we'll just log it
    console.log(`[EMAIL] Sending to: ${to}`);
    console.log(`[EMAIL] Subject: ${template.subject}`);
    console.log(`[EMAIL] Template sent successfully`);

    // Simulate async operation
    await new Promise((resolve) => setTimeout(resolve, 100));

    return true;
  } catch (error) {
    console.error("[EMAIL] Failed to send email:", error);
    return false;
  }
}

/**
 * Send payment notification email
 */
export async function sendPaymentNotification(
  notification: PaymentNotification
): Promise<boolean> {
  const template =
    notification.status === "success"
      ? generatePaymentSuccessEmail(notification)
      : generatePaymentFailedEmail(notification);

  return sendEmail(notification.merchantEmail, template);
}

/**
 * Email service wrapper for easy integration
 */
export const emailService = {
  async sendPaymentSuccessEmail(
    phoneNumber: string,
    amount: number,
    transactionId: string,
    merchantEmail: string = "merchant@vipertechs.com",
    merchantName: string = "VIPERTECHS"
  ): Promise<boolean> {
    return sendPaymentNotification({
      merchantEmail,
      merchantName,
      transactionId,
      amount,
      phoneNumber,
      network: "mpesa",
      timestamp: new Date(),
      status: "success",
    });
  },

  async sendPaymentFailedEmail(
    phoneNumber: string,
    amount: number,
    transactionId: string,
    failureReason?: string,
    merchantEmail: string = "merchant@vipertechs.com",
    merchantName: string = "VIPERTECHS"
  ): Promise<boolean> {
    return sendPaymentNotification({
      merchantEmail,
      merchantName,
      transactionId,
      amount,
      phoneNumber,
      network: "mpesa",
      timestamp: new Date(),
      status: "failed",
      failureReason,
    });
  },
};
