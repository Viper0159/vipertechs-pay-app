import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { getTransactionsByUser, createTransaction, getMerchantConfig } from "./db";
import { validatePhoneNumber, detectNetwork } from "./paymentRouter";
import { generatePaymentPrompt } from "./openaiService";
import { createSTKPushRequest, mpesaService } from "./mpesaService";
import { createCollectionRequest, airtelService } from "./airtelService";
import { toInternationalFormat } from "./paymentRouter";
import {
  parseCSV,
  validateBulkPaymentCSV,
  createBulkPayment,
  processBulkPaymentBatch,
  getBulkPaymentStatus,
  getUserBulkPayments,
} from "./bulkPaymentService";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  payment: router({
    initiate: protectedProcedure
      .input(
        z.object({
          phoneNumber: z.string().min(10, "Invalid phone number"),
          amount: z.number().positive("Amount must be positive"),
          contextData: z.string().min(1, "Context data is required"),
          network: z.enum(["mpesa", "airtel"]).optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        try {
          // Validate phone number
          const phoneValidation = validatePhoneNumber(input.phoneNumber);
          if (!phoneValidation.isValid) {
            throw new Error(phoneValidation.error || "Invalid phone number");
          }

          const network = input.network || phoneValidation.network;
          if (!network) {
            throw new Error("Could not determine payment network");
          }

          const normalizedPhone = phoneValidation.normalizedPhone;
          if (!normalizedPhone) {
            throw new Error("Failed to normalize phone number");
          }

          // Generate payment prompt using OpenAI
          const promptResponse = await generatePaymentPrompt({
            amount: input.amount,
            contextData: input.contextData,
            tone: "professional",
            merchantName: "VIPERTECHS",
          });

          if (!promptResponse.isValid) {
            throw new Error("Failed to generate payment prompt");
          }

          // Create transaction record
          const accountReference = `TXN-${Date.now()}-${Math.random().toString(36).substring(7)}`;

          const transactionResult = await createTransaction({
            userId: ctx.user.id,
            phoneNumber: normalizedPhone,
            amount: Math.round(input.amount * 100), // Convert to cents
            network,
            accountReference,
            transactionDesc: promptResponse.message,
            status: "pending",
            createdAt: new Date(),
            updatedAt: new Date(),
          });

          // Initiate payment based on network
          if (network === "mpesa") {
            const stkRequest = createSTKPushRequest(
              normalizedPhone,
              Math.round(input.amount),
              accountReference,
              promptResponse.message,
              process.env.DARAJA_CALLBACK_URL || "https://api.example.com/webhook/mpesa"
            );

            const mpesaResponse = await mpesaService.initiateSTKPush(stkRequest);

            return {
              success: true,
              transactionId: accountReference,
              network: "mpesa",
              message: "M-Pesa payment request sent",
              requestId: mpesaResponse.CheckoutRequestID,
            };
          } else if (network === "airtel") {
            const collectionRequest = createCollectionRequest(
              normalizedPhone,
              Math.round(input.amount),
              accountReference,
              promptResponse.message,
              process.env.AIRTEL_CALLBACK_URL || "https://api.example.com/webhook/airtel"
            );

            const airtelResponse = await airtelService.initiateCollection(collectionRequest);

            return {
              success: true,
              transactionId: accountReference,
              network: "airtel",
              message: "Airtel Money payment request sent",
              requestId: airtelResponse.data?.transaction_id || "",
            };
          }

          throw new Error("Unsupported network");
        } catch (error) {
          console.error("[Payment] Error initiating payment:", error);
          throw new Error(
            `Failed to initiate payment: ${error instanceof Error ? error.message : String(error)}`
          );
        }
      }),

    list: protectedProcedure
      .input(
        z.object({
          limit: z.number().positive().max(100).default(50),
        })
      )
      .query(async ({ ctx, input }) => {
        try {
          const txns = await getTransactionsByUser(ctx.user.id, input.limit);
          return txns.map((t) => ({
            id: t.id,
            phoneNumber: t.phoneNumber,
            amount: t.amount / 100, // Convert from cents
            network: t.network,
            status: t.status,
            accountReference: t.accountReference,
            transactionDesc: t.transactionDesc,
            createdAt: t.createdAt,
            completedAt: t.completedAt,
          }));
        } catch (error) {
          console.error("[Payment] Error listing transactions:", error);
          throw new Error("Failed to fetch transactions");
        }
      }),

    getStatus: protectedProcedure
      .input(z.object({ transactionId: z.string() }))
      .query(async ({ ctx, input }) => {
        try {
          // This would fetch the transaction and return its status
          return {
            transactionId: input.transactionId,
            status: "pending",
          };
        } catch (error) {
          console.error("[Payment] Error getting transaction status:", error);
          throw new Error("Failed to get transaction status");
        }
      }),
  }),

  bulkPayment: router({
    upload: protectedProcedure
      .input(
        z.object({
          csvContent: z.string().min(1, "CSV content is required"),
          fileName: z.string().min(1, "File name is required"),
        })
      )
      .mutation(async ({ ctx, input }) => {
        try {
          // Parse CSV
          const rows = parseCSV(input.csvContent);

          // Validate CSV data
          const validation = validateBulkPaymentCSV(rows);

          if (!validation.isValid) {
            return {
              success: false,
              errors: validation.errors,
              totalRows: validation.totalRows,
            };
          }

          // Create bulk payment batch
          const bulkPaymentId = await createBulkPayment(
            ctx.user.id,
            input.fileName,
            validation.validRows
          );

          // Start processing in background (don't await)
          processBulkPaymentBatch(bulkPaymentId, ctx.user.id).catch((error) => {
            console.error("[BulkPayment] Background processing error:", error);
          });

          return {
            success: true,
            bulkPaymentId,
            totalRows: validation.totalRows,
            validRows: validation.validRows.length,
          };
        } catch (error) {
          console.error("[BulkPayment] Error uploading CSV:", error);
          throw new Error(
            `Failed to upload bulk payment: ${error instanceof Error ? error.message : String(error)}`
          );
        }
      }),

    list: protectedProcedure
      .input(
        z.object({
          limit: z.number().positive().max(100).default(50),
        })
      )
      .query(async ({ ctx, input }) => {
        try {
          return await getUserBulkPayments(ctx.user.id, input.limit);
        } catch (error) {
          console.error("[BulkPayment] Error listing bulk payments:", error);
          throw new Error("Failed to fetch bulk payments");
        }
      }),

    getStatus: protectedProcedure
      .input(z.object({ bulkPaymentId: z.number() }))
      .query(async ({ ctx, input }) => {
        try {
          const result = await getBulkPaymentStatus(input.bulkPaymentId);
          return {
            bulkPayment: result.bulkPayment,
            items: result.items.map((item) => ({
              ...item,
              amount: item.amount / 100, // Convert from cents
            })),
          };
        } catch (error) {
          console.error("[BulkPayment] Error getting bulk payment status:", error);
          throw new Error("Failed to get bulk payment status");
        }
      }),
  }),
});

export type AppRouter = typeof appRouter;
