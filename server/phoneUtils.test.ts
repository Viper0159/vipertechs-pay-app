import { describe, it, expect } from "vitest";

type NetworkType = "mpesa" | "airtel" | "unknown";

const MPESA_PREFIXES = [
  "0712", "0713", "0714", "0715", "0716", "0717", "0718", "0719",
  "0768", "0769",
  "0790", "0791", "0792", "0793", "0794", "0795", "0796", "0797", "0798", "0799"
];

const AIRTEL_PREFIXES = [
  "0601", "0602", "0603", "0604", "0605", "0606",
  "0620", "0621", "0622", "0623", "0624", "0625", "0626", "0627", "0628", "0629",
  "0630", "0631", "0632", "0633", "0634", "0635", "0636", "0637", "0638", "0639",
  "0680", "0681", "0682", "0683", "0684", "0685", "0686", "0687", "0688", "0689"
];

function normalizePhoneNumber(phone: string): string {
  let cleaned = phone.replace(/\D/g, "");
  if (cleaned.startsWith("254")) {
    cleaned = "0" + cleaned.substring(3);
  }
  if (!cleaned.startsWith("0")) {
    cleaned = "0" + cleaned;
  }
  if (cleaned.length > 10) {
    cleaned = cleaned.substring(0, 10);
  } else if (cleaned.length < 10) {
    cleaned = cleaned.padEnd(10, "0");
  }
  return cleaned;
}

function detectNetwork(phone: string): NetworkType {
  const normalized = normalizePhoneNumber(phone);
  const prefix = normalized.substring(0, 4);

  if (MPESA_PREFIXES.includes(prefix)) {
    return "mpesa";
  }

  if (AIRTEL_PREFIXES.includes(prefix)) {
    return "airtel";
  }

  return "unknown";
}

function isValidPhoneNumber(phone: string): boolean {
  const normalized = normalizePhoneNumber(phone);
  const isValidFormat = normalized.length === 10 && /^0[0-9]{9}$/.test(normalized);
  const hasValidNetwork = detectNetwork(normalized) !== "unknown";
  return isValidFormat && hasValidNetwork;
}

describe("Phone Number Utilities (Server)", () => {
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

    it("should pad short numbers with zeros", () => {
      expect(normalizePhoneNumber("071234567")).toBe("0712345670");
    });
  });

  describe("detectNetwork", () => {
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

    it("should handle padded short numbers with valid network", () => {
      expect(isValidPhoneNumber("071234567")).toBe(true);
    });
  });
});
