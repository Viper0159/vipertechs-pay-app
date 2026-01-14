/**
 * Phone number formatting and validation utilities for Kenyan mobile networks
 */

export type NetworkType = "mpesa" | "airtel" | "unknown";

/**
 * M-Pesa prefixes: 0712-0719, 0768-0769, 0790-0799
 * Airtel prefixes: 0601-0606, 0620-0629, 0630-0639, 0680-0689
 */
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

/**
 * Normalize phone number to standard format (0XXXXXXXXX)
 */
export function normalizePhoneNumber(phone: string): string {
  // Remove all non-digit characters
  let cleaned = phone.replace(/\D/g, "");

  // If starts with 254 (country code), convert to 0 prefix
  if (cleaned.startsWith("254")) {
    cleaned = "0" + cleaned.substring(3);
  }

  // If doesn't start with 0, add it
  if (!cleaned.startsWith("0")) {
    cleaned = "0" + cleaned;
  }

  // Ensure it's exactly 10 digits
  if (cleaned.length > 10) {
    cleaned = cleaned.substring(0, 10);
  }

  return cleaned;
}

/**
 * Format phone number for display
 */
export function formatPhoneNumber(phone: string): string {
  const normalized = normalizePhoneNumber(phone);
  if (normalized.length !== 10) return phone;

  // Format as 0XXX XXX XXX
  return `${normalized.substring(0, 4)} ${normalized.substring(4, 7)} ${normalized.substring(7)}`;
}

/**
 * Detect network type from phone number
 */
export function detectNetwork(phone: string): NetworkType {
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

/**
 * Validate phone number format
 */
export function isValidPhoneNumber(phone: string): boolean {
  const normalized = normalizePhoneNumber(phone);
  return normalized.length === 10 && /^0[0-9]{9}$/.test(normalized);
}

/**
 * Get network display name
 */
export function getNetworkName(network: NetworkType): string {
  switch (network) {
    case "mpesa":
      return "M-Pesa (Safaricom)";
    case "airtel":
      return "Airtel Money";
    default:
      return "Unknown Network";
  }
}

/**
 * Format phone number with country code for API calls
 */
export function formatPhoneForAPI(phone: string): string {
  const normalized = normalizePhoneNumber(phone);
  if (normalized.length !== 10) return phone;

  // Convert to +254 format for API
  return "+254" + normalized.substring(1);
}
