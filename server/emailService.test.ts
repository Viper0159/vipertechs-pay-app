import { describe, it, expect } from "vitest";
import {
  generatePaymentSuccessEmail,
  generatePaymentFailedEmail,
  PaymentNotification,
} from "./emailService";

describe("Email Service", () => {
  const mockNotification: PaymentNotification = {
    merchantEmail: "merchant@example.com",
    merchantName: "Test Merchant",
    transactionId: "TXN-001",
    amount: 50000,
    phoneNumber: "0712345678",
    network: "mpesa",
    timestamp: new Date("2025-12-22T10:00:00Z"),
    status: "success",
  };

  describe("generatePaymentSuccessEmail", () => {
    it("should generate success email with correct subject", () => {
      const email = generatePaymentSuccessEmail(mockNotification);
      expect(email.subject).toContain("Payment Received");
      expect(email.subject).toContain("0712345678");
      expect(email.subject).toContain("Ksh");
    });

    it("should include transaction details in HTML", () => {
      const email = generatePaymentSuccessEmail(mockNotification);
      expect(email.html).toContain("TXN-001");
      expect(email.html).toContain("0712345678");
      expect(email.html).toContain("M-Pesa");
      expect(email.html).toContain("PAYMENT CONFIRMED");
      expect(email.html).toContain("Ksh");
    });

    it("should include transaction details in text", () => {
      const email = generatePaymentSuccessEmail(mockNotification);
      expect(email.text).toContain("TXN-001");
      expect(email.text).toContain("0712345678");
      expect(email.text).toContain("M-Pesa");
      expect(email.text).toContain("Ksh");
    });

    it("should handle Airtel network", () => {
      const airtelNotification: PaymentNotification = {
        ...mockNotification,
        network: "airtel",
      };
      const email = generatePaymentSuccessEmail(airtelNotification);
      expect(email.html).toContain("Airtel Money");
      expect(email.text).toContain("Airtel Money");
      expect(email.html).toContain("Ksh");
    });

    it("should include merchant name", () => {
      const email = generatePaymentSuccessEmail(mockNotification);
      expect(email.html).toContain("Test Merchant");
      expect(email.text).toContain("Test Merchant");
      expect(email.html).toContain("Ksh");
    });

    it("should include dashboard link", () => {
      const email = generatePaymentSuccessEmail(mockNotification);
      expect(email.html).toContain("https://vipertechs.manus.space/dashboard");
      expect(email.html).toContain("View Dashboard");
    });
  });

  describe("generatePaymentFailedEmail", () => {
    it("should generate failed email with correct subject", () => {
      const failedNotification: PaymentNotification = {
        ...mockNotification,
        status: "failed",
        failureReason: "Insufficient funds",
      };
      const email = generatePaymentFailedEmail(failedNotification);
      expect(email.subject).toContain("Payment Failed");
      expect(email.subject).toContain("0712345678");
      expect(email.subject).toContain("Ksh");
    });

    it("should include failure reason in HTML", () => {
      const failedNotification: PaymentNotification = {
        ...mockNotification,
        status: "failed",
        failureReason: "Insufficient funds",
      };
      const email = generatePaymentFailedEmail(failedNotification);
      expect(email.html).toContain("Insufficient funds");
      expect(email.html).toContain("PAYMENT FAILED");
      expect(email.html).toContain("Ksh");
    });

    it("should include failure reason in text", () => {
      const failedNotification: PaymentNotification = {
        ...mockNotification,
        status: "failed",
        failureReason: "Insufficient funds",
      };
      const email = generatePaymentFailedEmail(failedNotification);
      expect(email.text).toContain("Insufficient funds");
      expect(email.text).toContain("Ksh");
    });

    it("should handle missing failure reason", () => {
      const failedNotification: PaymentNotification = {
        ...mockNotification,
        status: "failed",
      };
      const email = generatePaymentFailedEmail(failedNotification);
      expect(email.html).toContain("Unknown error");
      expect(email.text).toContain("Unknown error");
      expect(email.html).toContain("Ksh");
    });

    it("should include transaction details", () => {
      const failedNotification: PaymentNotification = {
        ...mockNotification,
        status: "failed",
        failureReason: "Network error",
      };
      const email = generatePaymentFailedEmail(failedNotification);
      expect(email.html).toContain("TXN-001");
      expect(email.html).toContain("0712345678");
      expect(email.html).toContain("Ksh");
    });

    it("should include transactions link", () => {
      const failedNotification: PaymentNotification = {
        ...mockNotification,
        status: "failed",
      };
      const email = generatePaymentFailedEmail(failedNotification);
      expect(email.html).toContain("https://vipertechs.manus.space/transactions");
      expect(email.html).toContain("View Transactions");
    });
  });

  describe("Email formatting", () => {
    it("should have both HTML and text versions", () => {
      const email = generatePaymentSuccessEmail(mockNotification);
      expect(email.html).toBeTruthy();
      expect(email.text).toBeTruthy();
      expect(email.html.length > 500).toBe(true);
      expect(email.text.length > 300).toBe(true);
    });

    it("should include copyright notice", () => {
      const email = generatePaymentSuccessEmail(mockNotification);
      expect(email.html).toContain("Copyright 2025 VIPERTECHS");
      expect(email.text).toContain("Copyright 2025 VIPERTECHS");
      expect(email.html).toContain("All rights reserved");
    });

    it("should format date correctly", () => {
      const email = generatePaymentSuccessEmail(mockNotification);
      expect(email.html).toContain("2025");
      expect(email.text).toContain("2025");
      expect(email.html).toContain("December");
    });

    it("should have valid subject lines", () => {
      const email = generatePaymentSuccessEmail(mockNotification);
      expect(email.subject.length > 0).toBe(true);
      expect(email.subject.length < 200).toBe(true);
    });
  });
});
