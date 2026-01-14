import { describe, it, expect, beforeEach, vi } from "vitest";
import { validateSMSPhoneNumber } from "./smsService";

describe("SMS Service", () => {
  describe("validateSMSPhoneNumber", () => {
    it("should validate correct E.164 format phone numbers", () => {
      expect(validateSMSPhoneNumber("+254712345678")).toBe(true);
      expect(validateSMSPhoneNumber("+254700000000")).toBe(true);
      expect(validateSMSPhoneNumber("+1234567890")).toBe(true);
    });

    it("should reject invalid phone numbers", () => {
      expect(validateSMSPhoneNumber("254712345678")).toBe(false); // Missing +
      expect(validateSMSPhoneNumber("+0712345678")).toBe(false); // Country code starts with 0
      expect(validateSMSPhoneNumber("0712345678")).toBe(false); // No country code
      expect(validateSMSPhoneNumber("+254-712-345-678")).toBe(false); // Contains dashes
      expect(validateSMSPhoneNumber("+254 712 345 678")).toBe(false); // Contains spaces
    });

    it("should reject empty or invalid strings", () => {
      expect(validateSMSPhoneNumber("")).toBe(false);
      expect(validateSMSPhoneNumber("+")).toBe(false);
      expect(validateSMSPhoneNumber("abc")).toBe(false);
    });
  });
});
