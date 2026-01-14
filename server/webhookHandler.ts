/**
 * Webhook handler service for processing payment callbacks from M-Pesa and Airtel.
 * Validates callbacks, updates transaction status, and logs events.
 */

import { getDb } from "./db";
import { transactions, webhookEvents, paymentLogs } from "../drizzle/schema";
import { eq } from "drizzle-orm";
import { smsService } from "./smsService";
import { emailService } from "./emailService";

export interface MpesaCallbackData {
  Body: {
    stkCallback: {
      MerchantRequestID: string;
      CheckoutRequestID: string;
      ResultCode: number;
      ResultDesc: string;
      CallbackMetadata?: {
        Item: Array<{
          Name: string;
          Value: string | number;
        }>;
      };
    };
  };
}

export interface AirtelCallbackData {
  transaction_id: string;
  reference: string;
  status: string;
  amount: number;
  currency: string;
  subscriber_msisdn: string;
  timestamp: string;
}

/**
 * Process M-Pesa callback and update transaction status.
 */
export async function processMpesaCallback(callbackData: MpesaCallbackData): Promise<void> {
  const db = await getDb();
  if (!db) {
    console.error("[Webhook] Database not available");
    throw new Error("Database not available");
  }

  try {
    const stkCallback = callbackData.Body?.stkCallback;
    if (!stkCallback) {
      throw new Error("Invalid M-Pesa callback structure");
    }

    const { CheckoutRequestID, ResultCode, ResultDesc, CallbackMetadata } = stkCallback;

    // Find transaction by M-Pesa checkout request ID
    const txns = await db
      .select()
      .from(transactions)
      .where(eq(transactions.mpesaCheckoutRequestId, CheckoutRequestID))
      .limit(1);

    if (txns.length === 0) {
      console.warn(`[Webhook] Transaction not found for CheckoutRequestID: ${CheckoutRequestID}`);
      return;
    }

    const transaction = txns[0];

    // Determine transaction status based on ResultCode
    // ResultCode 0 = Success
    let status: "success" | "failed" | "pending" = "pending";
    if (ResultCode === 0) {
      status = "success";
    } else if (ResultCode !== 1032) {
      // 1032 = User cancelled
      status = "failed";
    }

    // Extract callback metadata if available
    let callbackMetadata = "";
    if (CallbackMetadata?.Item) {
      callbackMetadata = JSON.stringify(CallbackMetadata.Item);
    }

    // Update transaction status
    await db
      .update(transactions)
      .set({
        status,
        errorMessage: status === "failed" ? ResultDesc : null,
        completedAt: status !== "pending" ? new Date() : null,
        updatedAt: new Date(),
      })
      .where(eq(transactions.id, transaction.id));

    // Log webhook event
    await db.insert(webhookEvents).values({
      transactionId: transaction.id,
      network: "mpesa",
      eventData: JSON.stringify({
        CheckoutRequestID,
        ResultCode,
        ResultDesc,
        CallbackMetadata: callbackMetadata,
      }),
      processed: 1,
      processedAt: new Date(),
    });

    // Log payment event
    await db.insert(paymentLogs).values({
      transactionId: transaction.id,
      eventType: "callback_received",
      responsePayload: JSON.stringify(stkCallback),
      statusCode: 200,
    });

    console.log(`[Webhook] M-Pesa transaction ${transaction.id} updated to status: ${status}`);

    // Send SMS and Email notifications
    if (status === "success") {
      await smsService.sendPaymentSuccessNotification(
        transaction.phoneNumber,
        transaction.amount / 100,
        transaction.accountReference
      );
      await emailService.sendPaymentSuccessEmail(
        transaction.phoneNumber,
        transaction.amount / 100,
        transaction.accountReference
      );
    } else if (status === "failed") {
      await smsService.sendPaymentFailureNotification(
        transaction.phoneNumber,
        transaction.amount / 100,
        transaction.accountReference,
        ResultDesc
      );
      await emailService.sendPaymentFailedEmail(
        transaction.phoneNumber,
        transaction.amount / 100,
        transaction.accountReference,
        ResultDesc
      );
    }
  } catch (error) {
    console.error("[Webhook] Error processing M-Pesa callback:", error);
    throw error;
  }
}

/**
 * Process Airtel Money callback and update transaction status.
 */
export async function processAirtelCallback(callbackData: AirtelCallbackData): Promise<void> {
  const db = await getDb();
  if (!db) {
    console.error("[Webhook] Database not available");
    throw new Error("Database not available");
  }

  try {
    const { reference, status: airtelStatus, transaction_id } = callbackData;

    // Find transaction by Airtel request ID or account reference
    const txns = await db
      .select()
      .from(transactions)
      .where(eq(transactions.accountReference, reference))
      .limit(1);

    if (txns.length === 0) {
      console.warn(`[Webhook] Transaction not found for reference: ${reference}`);
      return;
    }

    const transaction = txns[0];

    // Map Airtel status to our status enum
    let status: "success" | "failed" | "pending" = "pending";
    if (airtelStatus === "Success" || airtelStatus === "COMPLETED") {
      status = "success";
    } else if (airtelStatus === "Failed" || airtelStatus === "FAILED") {
      status = "failed";
    }

    // Update transaction status
    await db
      .update(transactions)
      .set({
        status,
        airtelRequestId: transaction_id,
        errorMessage: status === "failed" ? airtelStatus : null,
        completedAt: status !== "pending" ? new Date() : null,
        updatedAt: new Date(),
      })
      .where(eq(transactions.id, transaction.id));

    // Log webhook event
    await db.insert(webhookEvents).values({
      transactionId: transaction.id,
      network: "airtel",
      eventData: JSON.stringify(callbackData),
      processed: 1,
      processedAt: new Date(),
    });

    // Log payment event
    await db.insert(paymentLogs).values({
      transactionId: transaction.id,
      eventType: "callback_received",
      responsePayload: JSON.stringify(callbackData),
      statusCode: 200,
    });

    console.log(`[Webhook] Airtel transaction ${transaction.id} updated to status: ${status}`);

    // Send SMS and Email notifications
    if (status === "success") {
      await smsService.sendPaymentSuccessNotification(
        transaction.phoneNumber,
        transaction.amount / 100,
        transaction.accountReference
      );
      await emailService.sendPaymentSuccessEmail(
        transaction.phoneNumber,
        transaction.amount / 100,
        transaction.accountReference
      );
    } else if (status === "failed") {
      await smsService.sendPaymentFailureNotification(
        transaction.phoneNumber,
        transaction.amount / 100,
        transaction.accountReference,
        airtelStatus
      );
      await emailService.sendPaymentFailedEmail(
        transaction.phoneNumber,
        transaction.amount / 100,
        transaction.accountReference,
        airtelStatus
      );
    }
  } catch (error) {
    console.error("[Webhook] Error processing Airtel callback:", error);
    throw error;
  }
}

/**
 * Log a webhook event without processing it (for unprocessed events).
 */
export async function logWebhookEvent(
  network: "mpesa" | "airtel",
  eventData: unknown,
  errorMessage?: string
): Promise<void> {
  const db = await getDb();
  if (!db) {
    console.error("[Webhook] Database not available");
    return;
  }

  try {
    await db.insert(webhookEvents).values({
      network,
      eventData: JSON.stringify(eventData),
      processed: 0,
      errorMessage: errorMessage || null,
    });
  } catch (error) {
    console.error("[Webhook] Error logging webhook event:", error);
  }
}
