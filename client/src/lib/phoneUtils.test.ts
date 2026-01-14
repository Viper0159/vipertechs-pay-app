import { describe, it, expect } from "vitest";
import {
  normalizePhoneNumber,
  formatPhoneNumber,
  detectNetwork,
  isValidPhoneNumber,
  getNetworkName,
  formatPhoneForAPI,
} from "./phoneUtils";

describe("Phone Number Utilities", () => {
  describe("normalizePhoneNumber", () => {
    it("should normalize phone numbers with 0 prefix", () => {
      expect(normalizePhoneNumber("0712345678")).toBe("0712345678");
    });

    it("should convert +254 country code to 0 prefix", () => {
      expect(normalizePhoneNumber("+254712345678")).toBe("0712345678");
    });

    it("should convert 254 country code to 0 prefix", () => {
      expect(normalizePhoneNumber("254712345678")).toBe("0712345678");
    });

    it("should add 0 prefix if missing", () => {
      expect(normalizePhoneNumber("712345678")).toBe("0712345678");
    });

    it("should remove non-digit characters", () => {
      expect(normalizePhoneNumber("071-234-5678")).toBe("0712345678");
      expect(normalizePhoneNumber("071 234 5678")).toBe("0712345678");
    });

    it("should truncate to 10 digits", () => {
      expect(normalizePhoneNumber("071234567890")).toBe("0712345678");
    });
  });

  describe("formatPhoneNumber", () => {
    it("should format phone number as 0XXX XXX XXX", () => {
      expect(formatPhoneNumber("0712345678")).toBe("0712 345 678");
    });

    it("should format phone number from +254 format", () => {
      expect(formatPhoneNumber("+254712345678")).toBe("0712 345 678");
    });

    it("should handle invalid phone numbers", () => {
      expect(formatPhoneNumber("123")).toBe("123");
    });
  });

  describe("detectNetwork", () => {
    // M-Pesa prefixes
    it("should detect M-Pesa from 0712-0719 prefixes", () => {
      expect(detectNetwork("0712345678")).toBe("mpesa");
      expect(detectNetwork("0715345678")).toBe("mpesa");
      expect(detectNetwork("0719345678")).toBe("mpesa");
    });

    it("should detect M-Pesa from 0768-0769 prefixes", () => {
      expect(detectNetwork("0768345678")).toBe("mpesa");
      expect(detectNetwork("0769345678")).toBe("mpesa");
    });

    it("should detect M-Pesa from 0790-0799 prefixes", () => {
      expect(detectNetwork("0790345678")).toBe("mpesa");
      expect(detectNetwork("0795345678")).toBe("mpesa");
      expect(detectNetwork("0799345678")).toBe("mpesa");
    });

    // Airtel prefixes
    it("should detect Airtel from 0601-0606 prefixes", () => {
      expect(detectNetwork("0601345678")).toBe("airtel");
      expect(detectNetwork("0603345678")).toBe("airtel");
      expect(detectNetwork("0606345678")).toBe("airtel");
    });

    it("should detect Airtel from 0620-0629 prefixes", () => {
      expect(detectNetwork("0620345678")).toBe("airtel");
      expect(detectNetwork("0625345678")).toBe("airtel");
      expect(detectNetwork("0629345678")).toBe("airtel");
    });

    it("should detect Airtel from 0630-0639 prefixes", () => {
      expect(detectNetwork("0630345678")).toBe("airtel");
      expect(detectNetwork("0635345678")).toBe("airtel");
      expect(detectNetwork("0639345678")).toBe("airtel");
    });

    it("should detect Airtel from 0680-0689 prefixes", () => {
      expect(detectNetwork("0680345678")).toBe("airtel");
      expect(detectNetwork("0685345678")).toBe("airtel");
      expect(detectNetwork("0689345678")).toBe("airtel");
    });

    it("should return unknown for invalid prefixes", () => {
      expect(detectNetwork("0500345678")).toBe("unknown");
      expect(detectNetwork("0700345678")).toBe("unknown");
    });
  });

  describe("isValidPhoneNumber", () => {
    it("should validate correct M-Pesa numbers", () => {
      expect(isValidPhoneNumber("0712345678")).toBe(true);
      expect(isValidPhoneNumber("0719345678")).toBe(true);
      expect(isValidPhoneNumber("0768345678")).toBe(true);
    });

    it("should validate correct Airtel numbers", () => {
      expect(isValidPhoneNumber("0601345678")).toBe(true);
      expect(isValidPhoneNumber("0625345678")).toBe(true);
      expect(isValidPhoneNumber("0685345678")).toBe(true);
    });

    it("should reject invalid prefixes", () => {
      expect(isValidPhoneNumber("0500345678")).toBe(false);
      expect(isValidPhoneNumber("0700345678")).toBe(false);
    });

    it("should reject incorrect lengths", () => {
      expect(isValidPhoneNumber("071234567")).toBe(false);
      expect(isValidPhoneNumber("07123456789")).toBe(false);
    });

    it("should reject non-numeric characters", () => {
      expect(isValidPhoneNumber("071-234-5678")).toBe(false);
    });
  });

  describe("getNetworkName", () => {
    it("should return M-Pesa display name", () => {
      expect(getNetworkName("mpesa")).toBe("M-Pesa (Safaricom)");
    });

    it("should return Airtel display name", () => {
      expect(getNetworkName("airtel")).toBe("Airtel Money");
    });

    it("should return Unknown Network for unknown", () => {
      expect(getNetworkName("unknown")).toBe("Unknown Network");
    });
  });

  describe("formatPhoneForAPI", () => {
    it("should format phone number with +254 country code", () => {
      expect(formatPhoneForAPI("0712345678")).toBe("+254712345678");
    });

    it("should handle already formatted numbers", () => {
      expect(formatPhoneForAPI("+254712345678")).toBe("+254712345678");
    });

    it("should handle 254 prefix", () => {
      expect(formatPhoneForAPI("254712345678")).toBe("+254712345678");
    });

    it("should handle invalid numbers", () => {
      expect(formatPhoneForAPI("123")).toBe("123");
    });
  });

  describe("Integration scenarios", () => {
    it("should handle complete flow for M-Pesa number", () => {
      const input = "+254712345678";
      expect(isValidPhoneNumber(input)).toBe(true);
      expect(detectNetwork(input)).toBe("mpesa");
      expect(formatPhoneNumber(input)).toBe("0712 345 678");
      expect(formatPhoneForAPI(input)).toBe("+254712345678");
    });

    it("should handle complete flow for Airtel number", () => {
      const input = "0625123456";
      expect(isValidPhoneNumber(input)).toBe(true);
      expect(detectNetwork(input)).toBe("airtel");
      expect(formatPhoneNumber(input)).toBe("0625 123 456");
      expect(formatPhoneForAPI(input)).toBe("+254625123456");
    });

    it("should handle invalid number throughout flow", () => {
      const input = "0500123456";
      expect(isValidPhoneNumber(input)).toBe(false);
      expect(detectNetwork(input)).toBe("unknown");
    });
  });
});
