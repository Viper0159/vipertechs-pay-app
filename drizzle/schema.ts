import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

export const transactions = mysqlTable("transactions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id),
  phoneNumber: varchar("phoneNumber", { length: 20 }).notNull(),
  amount: int("amount").notNull(), // Amount in cents (KES)
  network: mysqlEnum("network", ["mpesa", "airtel"]).notNull(),
  status: mysqlEnum("status", ["pending", "success", "failed", "cancelled"]).default("pending").notNull(),
  accountReference: varchar("accountReference", { length: 100 }).notNull().unique(),
  transactionDesc: text("transactionDesc"),
  mpesaRequestId: varchar("mpesaRequestId", { length: 255 }),
  airtelRequestId: varchar("airtelRequestId", { length: 255 }),
  mpesaCheckoutRequestId: varchar("mpesaCheckoutRequestId", { length: 255 }),
  errorMessage: text("errorMessage"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  completedAt: timestamp("completedAt"),
});

export type Transaction = typeof transactions.$inferSelect;
export type InsertTransaction = typeof transactions.$inferInsert;

export const merchantConfigs = mysqlTable("merchantConfigs", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique().references(() => users.id),
  mpesaShortCode: varchar("mpesaShortCode", { length: 10 }),
  mpesaPasskey: varchar("mpesaPasskey", { length: 255 }),
  mpesaConsumerKey: varchar("mpesaConsumerKey", { length: 255 }),
  mpesaConsumerSecret: varchar("mpesaConsumerSecret", { length: 255 }),
  airtelMsisdn: varchar("airtelMsisdn", { length: 20 }),
  airtelApiKey: varchar("airtelApiKey", { length: 255 }),
  airtelApiSecret: varchar("airtelApiSecret", { length: 255 }),
  airtelClientId: varchar("airtelClientId", { length: 255 }),
  airtelClientSecret: varchar("airtelClientSecret", { length: 255 }),
  webhookUrl: varchar("webhookUrl", { length: 500 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type MerchantConfig = typeof merchantConfigs.$inferSelect;
export type InsertMerchantConfig = typeof merchantConfigs.$inferInsert;

export const paymentLogs = mysqlTable("paymentLogs", {
  id: int("id").autoincrement().primaryKey(),
  transactionId: int("transactionId").notNull().references(() => transactions.id),
  eventType: mysqlEnum("eventType", ["initiated", "callback_received", "status_checked", "error", "retry"]).notNull(),
  requestPayload: text("requestPayload"),
  responsePayload: text("responsePayload"),
  statusCode: int("statusCode"),
  errorDetails: text("errorDetails"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type PaymentLog = typeof paymentLogs.$inferSelect;
export type InsertPaymentLog = typeof paymentLogs.$inferInsert;

export const webhookEvents = mysqlTable("webhookEvents", {
  id: int("id").autoincrement().primaryKey(),
  transactionId: int("transactionId").references(() => transactions.id),
  network: mysqlEnum("network", ["mpesa", "airtel"]).notNull(),
  eventData: text("eventData").notNull(),
  processed: int("processed").default(0).notNull(), // 0 = false, 1 = true
  processedAt: timestamp("processedAt"),
  errorMessage: text("errorMessage"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type WebhookEvent = typeof webhookEvents.$inferSelect;
export type InsertWebhookEvent = typeof webhookEvents.$inferInsert;
export const bulkPayments = mysqlTable("bulkPayments", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id),
  fileName: varchar("fileName", { length: 255 }).notNull(),
  totalRecords: int("totalRecords").notNull(),
  successCount: int("successCount").default(0).notNull(),
  failedCount: int("failedCount").default(0).notNull(),
  pendingCount: int("pendingCount").default(0).notNull(),
  status: mysqlEnum("status", ["processing", "completed", "failed"]).default("processing").notNull(),
  errorMessage: text("errorMessage"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  completedAt: timestamp("completedAt"),
});

export type BulkPayment = typeof bulkPayments.$inferSelect;
export type InsertBulkPayment = typeof bulkPayments.$inferInsert;

export const bulkPaymentItems = mysqlTable("bulkPaymentItems", {
  id: int("id").autoincrement().primaryKey(),
  bulkPaymentId: int("bulkPaymentId").notNull().references(() => bulkPayments.id),
  transactionId: int("transactionId").references(() => transactions.id),
  rowNumber: int("rowNumber").notNull(),
  phoneNumber: varchar("phoneNumber", { length: 20 }).notNull(),
  amount: int("amount").notNull(), // Amount in cents (KES)
  contextData: text("contextData"),
  network: mysqlEnum("network", ["mpesa", "airtel"]),
  status: mysqlEnum("status", ["pending", "success", "failed", "skipped"]).default("pending").notNull(),
  errorMessage: text("errorMessage"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type BulkPaymentItem = typeof bulkPaymentItems.$inferSelect;
export type InsertBulkPaymentItem = typeof bulkPaymentItems.$inferInsert;
