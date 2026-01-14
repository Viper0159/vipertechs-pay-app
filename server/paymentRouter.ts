/**
 * Payment routing logic to detect phone number network and route to correct API.
 * Supports M-Pesa (Safaricom) and Airtel Money in Kenya.
 */

export type PaymentNetwork = "mpesa" | "airtel";

export interface PhoneValidationResult {
  isValid: boolean;
  network?: PaymentNetwork;
  normalizedPhone?: string;
  error?: string;
}

/**
 * M-Pesa prefixes in Kenya (Safaricom)
 * Safaricom uses: 0700-0799, 0710-0719, 0720-0729, 0730-0739, 0740-0749, 0750-0759, 0760-0769, 0770-0779, 0780-0789, 0790-0799
 */
const MPESA_PREFIXES = [
  "0700", "0701", "0702", "0703", "0704", "0705", "0706", "0707", "0708", "0709",
  "0710", "0711", "0712", "0713", "0714", "0715", "0716", "0717", "0718", "0719",
  "0720", "0721", "0722", "0723", "0724", "0725", "0726", "0727", "0728", "0729",
  "0730", "0731", "0732", "0733", "0734", "0735", "0736", "0737", "0738", "0739",
  "0740", "0741", "0742", "0743", "0744", "0745", "0746", "0747", "0748", "0749",
  "0750", "0751", "0752", "0753", "0754", "0755", "0756", "0757", "0758", "0759",
  "0760", "0761", "0762", "0763", "0764", "0765", "0766", "0767", "0768", "0769",
  "0770", "0771", "0772", "0773", "0774", "0775", "0776", "0777", "0778", "0779",
  "0780", "0781", "0782", "0783", "0784", "0785", "0786", "0787", "0788", "0789",
  "0790", "0791", "0792", "0793", "0794", "0795", "0796", "0797", "0798", "0799",
];

/**
 * Airtel Money prefixes in Kenya
 * Airtel uses: 0600-0699
 */
const AIRTEL_PREFIXES = [
  "0600", "0601", "0602", "0603", "0604", "0605", "0606", "0607", "0608", "0609",
  "0610", "0611", "0612", "0613", "0614", "0615", "0616", "0617", "0618", "0619",
  "0620", "0621", "0622", "0623", "0624", "0625", "0626", "0627", "0628", "0629",
  "0630", "0631", "0632", "0633", "0634", "0635", "0636", "0637", "0638", "0639",
  "0640", "0641", "0642", "0643", "0644", "0645", "0646", "0647", "0648", "0649",
  "0650", "0651", "0652", "0653", "0654", "0655", "0656", "0657", "0658", "0659",
  "0660", "0661", "0662", "0663", "0664", "0665", "0666", "0667", "0668", "0669",
  "0670", "0671", "0672", "0673", "0674", "0675", "0676", "0677", "0678", "0679",
  "0680", "0681", "0682", "0683", "0684", "0685", "0686", "0687", "0688", "0689",
  "0690", "0691", "0692", "0693", "0694", "0695", "0696", "0697", "0698", "0699",
];

/**
 * Normalize a phone number to the standard format.
 * Accepts formats like: 254712345678, +254712345678, 0712345678
 * Returns: 254712345678 (international format without +)
 */
export function normalizePhoneNumber(phone: string): string {
  // Remove all non-digit characters
  const cleaned = phone.replace(/\D/g, "");

  // If it starts with 0, replace with 254
  if (cleaned.startsWith("0")) {
    return "254" + cleaned.substring(1);
  }

  // If it starts with 254, return as is
  if (cleaned.startsWith("254")) {
    return cleaned;
  }

  // Otherwise, assume it's missing the country code
  return "254" + cleaned;
}

/**
 * Detect the payment network based on phone number prefix.
 */
export function detectNetwork(phoneNumber: string): PaymentNetwork | null {
  // Normalize the phone number first
  const normalized = normalizePhoneNumber(phoneNumber);

  // Convert to local format (0XXXXXXXXX) for prefix matching
  const localFormat = "0" + normalized.substring(3);

  // Check the first 4 digits for network detection
  const prefix = localFormat.substring(0, 4);

  if (MPESA_PREFIXES.includes(prefix)) {
    return "mpesa";
  }

  if (AIRTEL_PREFIXES.includes(prefix)) {
    return "airtel";
  }

  return null;
}

/**
 * Validate a phone number and detect its network.
 * Returns validation result with network and normalized phone number.
 */
export function validatePhoneNumber(phoneNumber: string): PhoneValidationResult {
  try {
    // Remove whitespace
    const trimmed = phoneNumber.trim();

    if (!trimmed) {
      return {
        isValid: false,
        error: "Phone number is required",
      };
    }

    // Check length (should be 10-13 digits after cleaning)
    const cleaned = trimmed.replace(/\D/g, "");
    if (cleaned.length < 10 || cleaned.length > 13) {
      return {
        isValid: false,
        error: "Phone number must be between 10 and 13 digits",
      };
    }

    // Normalize the phone number
    const normalized = normalizePhoneNumber(trimmed);

    // Detect the network
    const network = detectNetwork(normalized);

    if (!network) {
      return {
        isValid: false,
        normalizedPhone: normalized,
        error: "Phone number does not match any supported network (M-Pesa or Airtel)",
      };
    }

    return {
      isValid: true,
      network,
      normalizedPhone: normalized,
    };
  } catch (error) {
    return {
      isValid: false,
      error: `Phone validation error: ${error instanceof Error ? error.message : String(error)}`,
    };
  }
}

/**
 * Convert international format (254XXXXXXXXX) to local format (0XXXXXXXXX)
 */
export function toLocalFormat(phoneNumber: string): string {
  const normalized = normalizePhoneNumber(phoneNumber);
  return "0" + normalized.substring(3);
}

/**
 * Convert local format (0XXXXXXXXX) to international format (254XXXXXXXXX)
 */
export function toInternationalFormat(phoneNumber: string): string {
  return normalizePhoneNumber(phoneNumber);
}
