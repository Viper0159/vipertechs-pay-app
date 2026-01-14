import { describe, expect, it } from "vitest";
import {
  validatePhoneNumber,
  detectNetwork,
  normalizePhoneNumber,
  toLocalFormat,
  toInternationalFormat,
} from "./paymentRouter";

describe("Payment Router", () => {
  describe("normalizePhoneNumber", () => {
    it("should convert local format to international format", () => {
      expect(normalizePhoneNumber("0712345678")).toBe("254712345678");
    });

    it("should handle international format with +", () => {
      expect(normalizePhoneNumber("+254712345678")).toBe("254712345678");
    });

    it("should handle international format without +", () => {
      expect(normalizePhoneNumber("254712345678")).toBe("254712345678");
    });

    it("should handle phone numbers with spaces and dashes", () => {
      expect(normalizePhoneNumber("0712-345-678")).toBe("254712345678");
      expect(normalizePhoneNumber("071 234 5678")).toBe("254712345678");
    });
  });

  describe("detectNetwork", () => {
    it("should detect M-Pesa for Safaricom numbers (07xx)", () => {
      expect(detectNetwork("0712345678")).toBe("mpesa");
      expect(detectNetwork("0722345678")).toBe("mpesa");
      expect(detectNetwork("0732345678")).toBe("mpesa");
      expect(detectNetwork("0742345678")).toBe("mpesa");
      expect(detectNetwork("0752345678")).toBe("mpesa");
      expect(detectNetwork("0762345678")).toBe("mpesa");
      expect(detectNetwork("0772345678")).toBe("mpesa");
      expect(detectNetwork("0782345678")).toBe("mpesa");
      expect(detectNetwork("0792345678")).toBe("mpesa");
    });

    it("should detect Airtel for Airtel numbers (06xx)", () => {
      expect(detectNetwork("0612345678")).toBe("airtel");
      expect(detectNetwork("0622345678")).toBe("airtel");
      expect(detectNetwork("0632345678")).toBe("airtel");
      expect(detectNetwork("0642345678")).toBe("airtel");
      expect(detectNetwork("0652345678")).toBe("airtel");
      expect(detectNetwork("0662345678")).toBe("airtel");
      expect(detectNetwork("0672345678")).toBe("airtel");
      expect(detectNetwork("0682345678")).toBe("airtel");
      expect(detectNetwork("0692345678")).toBe("airtel");
    });

    it("should return null for unknown prefixes", () => {
      expect(detectNetwork("0512345678")).toBeNull();
      expect(detectNetwork("0812345678")).toBeNull();
      expect(detectNetwork("0912345678")).toBeNull();
    });

    it("should work with international format", () => {
      expect(detectNetwork("254712345678")).toBe("mpesa");
      expect(detectNetwork("254612345678")).toBe("airtel");
    });
  });

  describe("validatePhoneNumber", () => {
    it("should validate M-Pesa numbers", () => {
      const result = validatePhoneNumber("0712345678");
      expect(result.isValid).toBe(true);
      expect(result.network).toBe("mpesa");
      expect(result.normalizedPhone).toBe("254712345678");
    });

    it("should validate Airtel numbers", () => {
      const result = validatePhoneNumber("0612345678");
      expect(result.isValid).toBe(true);
      expect(result.network).toBe("airtel");
      expect(result.normalizedPhone).toBe("254612345678");
    });

    it("should reject empty phone numbers", () => {
      const result = validatePhoneNumber("");
      expect(result.isValid).toBe(false);
      expect(result.error).toContain("required");
    });

    it("should reject phone numbers with invalid length", () => {
      const result = validatePhoneNumber("071234");
      expect(result.isValid).toBe(false);
      expect(result.error).toContain("between 10 and 13 digits");
    });

    it("should reject phone numbers with unknown network", () => {
      const result = validatePhoneNumber("0512345678");
      expect(result.isValid).toBe(false);
      expect(result.error).toContain("does not match any supported network");
    });

    it("should handle phone numbers with spaces and special characters", () => {
      const result = validatePhoneNumber("+254 712 345 678");
      expect(result.isValid).toBe(true);
      expect(result.network).toBe("mpesa");
    });
  });

  describe("toLocalFormat", () => {
    it("should convert international to local format", () => {
      expect(toLocalFormat("254712345678")).toBe("0712345678");
      expect(toLocalFormat("+254712345678")).toBe("0712345678");
    });
  });

  describe("toInternationalFormat", () => {
    it("should convert local to international format", () => {
      expect(toInternationalFormat("0712345678")).toBe("254712345678");
    });
  });
});
