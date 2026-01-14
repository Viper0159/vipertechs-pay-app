/**
 * Bulk Payment Service
 * Handles CSV upload, validation, and batch processing of payment requests
 */

import { getDb } from "./db";
import { bulkPayments, bulkPaymentItems, transactions } from "../drizzle/schema";
import { eq } from "drizzle-orm";
import { validatePhoneNumber, detectNetwork } from "./paymentRouter";
import { generatePaymentPrompt } from "./openaiService";
import { createSTKPushRequest, mpesaService } from "./mpesaService";
import { createCollectionRequest, airtelService } from "./airtelService";
import { toInternationalFormat } from "./paymentRouter";

export interface BulkPaymentRow {
  phoneNumber: string;
  amount: number;
  contextData: string;
  network?: "mpesa" | "airtel";
}

export interface BulkPaymentValidationResult {
  isValid: boolean;
  errors: Array<{
    row: number;
    field: string;
    message: string;
  }>;
  validRows: BulkPaymentRow[];
  totalRows: number;
}

/**
 * Parse CSV content into bulk payment rows
 */
export function parseCSV(csvContent: string): BulkPaymentRow[] {
  const lines = csvContent.trim().split("\n");
  const rows: BulkPaymentRow[] = [];

  // Skip header row
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    const parts = line.split(",").map((p) => p.trim());
    if (parts.length < 3) continue;

    rows.push({
      phoneNumber: parts[0],
      amount: parseFloat(parts[1]),
      contextData: parts[2],
      network: parts[3] as "mpesa" | "airtel" | undefined,
    });
  }

  return rows;
}

/**
 * Validate bulk payment CSV data
 */
export function validateBulkPaymentCSV(rows: BulkPaymentRow[]): BulkPaymentValidationResult {
  const errors: Array<{ row: number; field: string; message: string }> = [];
  const validRows: BulkPaymentRow[] = [];

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const rowNumber = i + 2; // +2 because CSV is 1-indexed and we skip header
    let isRowValid = true;

    // Validate phone number
    if (!row.phoneNumber) {
      errors.push({ row: rowNumber, field: "phoneNumber", message: "Phone number is required" });
      isRowValid = false;
    } else {
      const phoneValidation = validatePhoneNumber(row.phoneNumber);
      if (!phoneValidation.isValid) {
        errors.push({
          row: rowNumber,
          field: "phoneNumber",
          message: phoneValidation.error || "Invalid phone number",
        });
        isRowValid = false;
      }
    }

    // Validate amount
    if (!row.amount || isNaN(row.amount) || row.amount <= 0) {
      errors.push({ row: rowNumber, field: "amount", message: "Amount must be a positive number" });
      isRowValid = false;
    }

    // Validate context data
    if (!row.contextData || row.contextData.trim().length === 0) {
      errors.push({ row: rowNumber, field: "contextData", message: "Context data is required" });
      isRowValid = false;
    }

    // Validate network if provided
    if (row.network && row.network !== "mpesa" && row.network !== "airtel") {
      errors.push({
        row: rowNumber,
        field: "network",
        message: "Network must be 'mpesa' or 'airtel'",
      });
      isRowValid = false;
    }

    if (isRowValid) {
      validRows.push(row);
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    validRows,
    totalRows: rows.length,
  };
}

/**
 * Create bulk payment batch and items in database
 */
export async function createBulkPayment(
  userId: number,
  fileName: string,
  rows: BulkPaymentRow[]
): Promise<number> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  // Create bulk payment record
  const bulkPaymentResult = await db.insert(bulkPayments).values({
    userId,
    fileName,
    totalRecords: rows.length,
    pendingCount: rows.length,
    status: "processing",
  });

  const bulkPaymentId = Number(bulkPaymentResult[0].insertId);

  // Create bulk payment items
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const phoneValidation = validatePhoneNumber(row.phoneNumber);
    const network = row.network || phoneValidation.network || "mpesa";

    await db.insert(bulkPaymentItems).values({
      bulkPaymentId,
      rowNumber: i + 2, // +2 for CSV row number (1-indexed + header)
      phoneNumber: phoneValidation.normalizedPhone || row.phoneNumber,
      amount: Math.round(row.amount * 100), // Convert to cents
      contextData: row.contextData,
      network,
      status: "pending",
    });
  }

  return bulkPaymentId;
}

/**
 * Process a single bulk payment item
 */
async function processBulkPaymentItem(
  item: typeof bulkPaymentItems.$inferSelect,
  userId: number
): Promise<void> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  try {
    // Generate payment prompt
    const promptResponse = await generatePaymentPrompt({
      amount: item.amount / 100,
      contextData: item.contextData || "",
      tone: "professional",
      merchantName: "VIPERTECHS",
    });

    if (!promptResponse.isValid) {
      throw new Error("Failed to generate payment prompt");
    }

    // Create transaction record
    const accountReference = `BULK-${item.bulkPaymentId}-${item.id}-${Date.now()}`;

    const transactionResult = await db.insert(transactions).values({
      userId,
      phoneNumber: item.phoneNumber,
      amount: item.amount,
      network: item.network || "mpesa",
      accountReference,
      transactionDesc: promptResponse.message,
      status: "pending",
    });

    const transactionId = Number(transactionResult[0].insertId);

    // Update bulk payment item with transaction ID
    await db
      .update(bulkPaymentItems)
      .set({ transactionId })
      .where(eq(bulkPaymentItems.id, item.id));

    // Initiate payment based on network
    if (item.network === "mpesa") {
      const stkRequest = createSTKPushRequest(
        item.phoneNumber,
        Math.round(item.amount / 100),
        accountReference,
        promptResponse.message,
        process.env.DARAJA_CALLBACK_URL || "https://api.example.com/webhook/mpesa"
      );

      await mpesaService.initiateSTKPush(stkRequest);
    } else if (item.network === "airtel") {
      const collectionRequest = createCollectionRequest(
        item.phoneNumber,
        Math.round(item.amount / 100),
        accountReference,
        promptResponse.message,
        process.env.AIRTEL_CALLBACK_URL || "https://api.example.com/webhook/airtel"
      );

      await airtelService.initiateCollection(collectionRequest);
    }

    // Update item status to success (initiated)
    await db
      .update(bulkPaymentItems)
      .set({ status: "success", updatedAt: new Date() })
      .where(eq(bulkPaymentItems.id, item.id));

    console.log(`[BulkPayment] Successfully processed item ${item.id}`);
  } catch (error) {
    console.error(`[BulkPayment] Error processing item ${item.id}:`, error);

    // Update item status to failed
    await db
      .update(bulkPaymentItems)
      .set({
        status: "failed",
        errorMessage: error instanceof Error ? error.message : "Unknown error",
        updatedAt: new Date(),
      })
      .where(eq(bulkPaymentItems.id, item.id));
  }
}

/**
 * Process all items in a bulk payment batch
 */
export async function processBulkPaymentBatch(bulkPaymentId: number, userId: number): Promise<void> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  try {
    // Get all pending items
    const items = await db
      .select()
      .from(bulkPaymentItems)
      .where(eq(bulkPaymentItems.bulkPaymentId, bulkPaymentId));

    // Process items with delay to avoid rate limiting
    for (const item of items) {
      if (item.status === "pending") {
        await processBulkPaymentItem(item, userId);
        // Add delay between requests (500ms)
        await new Promise((resolve) => setTimeout(resolve, 500));
      }
    }

    // Update bulk payment status
    const updatedItems = await db
      .select()
      .from(bulkPaymentItems)
      .where(eq(bulkPaymentItems.bulkPaymentId, bulkPaymentId));

    const successCount = updatedItems.filter((i) => i.status === "success").length;
    const failedCount = updatedItems.filter((i) => i.status === "failed").length;
    const pendingCount = updatedItems.filter((i) => i.status === "pending").length;

    await db
      .update(bulkPayments)
      .set({
        successCount,
        failedCount,
        pendingCount,
        status: pendingCount === 0 ? "completed" : "processing",
        completedAt: pendingCount === 0 ? new Date() : null,
        updatedAt: new Date(),
      })
      .where(eq(bulkPayments.id, bulkPaymentId));

    console.log(`[BulkPayment] Batch ${bulkPaymentId} processing complete: ${successCount} success, ${failedCount} failed`);
  } catch (error) {
    console.error(`[BulkPayment] Error processing batch ${bulkPaymentId}:`, error);

    // Update bulk payment status to failed
    await db
      .update(bulkPayments)
      .set({
        status: "failed",
        errorMessage: error instanceof Error ? error.message : "Unknown error",
        updatedAt: new Date(),
      })
      .where(eq(bulkPayments.id, bulkPaymentId));
  }
}

/**
 * Get bulk payment status and details
 */
export async function getBulkPaymentStatus(bulkPaymentId: number) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  const bulkPayment = await db
    .select()
    .from(bulkPayments)
    .where(eq(bulkPayments.id, bulkPaymentId))
    .limit(1);

  if (bulkPayment.length === 0) {
    throw new Error("Bulk payment not found");
  }

  const items = await db
    .select()
    .from(bulkPaymentItems)
    .where(eq(bulkPaymentItems.bulkPaymentId, bulkPaymentId));

  return {
    bulkPayment: bulkPayment[0],
    items,
  };
}

/**
 * Get all bulk payments for a user
 */
export async function getUserBulkPayments(userId: number, limit: number = 50) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  return db.select().from(bulkPayments).where(eq(bulkPayments.userId, userId)).limit(limit);
}
