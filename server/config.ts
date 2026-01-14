/**
 * Configuration management for payment APIs and services.
 * All credentials are loaded from environment variables.
 */

export interface DarajaConfig {
  consumerKey: string;
  consumerSecret: string;
  businessShortCode: string;
  passkey: string;
  baseUrl: string;
  callbackUrl: string;
}

export interface AirtelConfig {
  clientId: string;
  clientSecret: string;
  msisdn: string;
  baseUrl: string;
  callbackUrl: string;
}

export interface OpenAIConfig {
  apiKey: string;
  model: string;
}

export interface PaymentConfig {
  daraja: DarajaConfig;
  airtel: AirtelConfig;
  openai: OpenAIConfig;
}

/**
 * Load payment configuration from environment variables.
 * This function validates that all required environment variables are set.
 */
export function loadPaymentConfig(): PaymentConfig {
  // Daraja 3.0 Configuration
  const darajaConsumerKey = process.env.DARAJA_CONSUMER_KEY;
  const darajaConsumerSecret = process.env.DARAJA_CONSUMER_SECRET;
  const darajaBusinessShortCode = process.env.DARAJA_BUSINESS_SHORT_CODE;
  const darajaPasskey = process.env.DARAJA_PASSKEY;
  const darajaBaseUrl = process.env.DARAJA_BASE_URL || "https://sandbox.safaricom.co.ke";
  const darajaCallbackUrl = process.env.DARAJA_CALLBACK_URL;

  // Airtel Money Configuration
  const airtelClientId = process.env.AIRTEL_CLIENT_ID;
  const airtelClientSecret = process.env.AIRTEL_CLIENT_SECRET;
  const airtelMsisdn = process.env.AIRTEL_MSISDN;
  const airtelBaseUrl = process.env.AIRTEL_BASE_URL || "https://api.airtel.africa";
  const airtelCallbackUrl = process.env.AIRTEL_CALLBACK_URL;

  // OpenAI Configuration
  const openaiApiKey = process.env.OPENAI_API_KEY;
  const openaiModel = process.env.OPENAI_MODEL || "gpt-4.1-mini";

  // Validate required Daraja configuration
  if (!darajaConsumerKey || !darajaConsumerSecret || !darajaBusinessShortCode || !darajaPasskey) {
    console.warn(
      "[Config] Warning: Daraja 3.0 configuration incomplete. M-Pesa payments will not work.",
      {
        hasConsumerKey: !!darajaConsumerKey,
        hasConsumerSecret: !!darajaConsumerSecret,
        hasBusinessShortCode: !!darajaBusinessShortCode,
        hasPasskey: !!darajaPasskey,
      }
    );
  }

  // Validate required Airtel configuration
  if (!airtelClientId || !airtelClientSecret || !airtelMsisdn) {
    console.warn(
      "[Config] Warning: Airtel Money configuration incomplete. Airtel payments will not work.",
      {
        hasClientId: !!airtelClientId,
        hasClientSecret: !!airtelClientSecret,
        hasMsisdn: !!airtelMsisdn,
      }
    );
  }

  // Validate OpenAI configuration
  if (!openaiApiKey) {
    console.warn("[Config] Warning: OpenAI API key not set. Prompt generation will not work.");
  }

  return {
    daraja: {
      consumerKey: darajaConsumerKey || "",
      consumerSecret: darajaConsumerSecret || "",
      businessShortCode: darajaBusinessShortCode || "",
      passkey: darajaPasskey || "",
      baseUrl: darajaBaseUrl,
      callbackUrl: darajaCallbackUrl || "",
    },
    airtel: {
      clientId: airtelClientId || "",
      clientSecret: airtelClientSecret || "",
      msisdn: airtelMsisdn || "",
      baseUrl: airtelBaseUrl,
      callbackUrl: airtelCallbackUrl || "",
    },
    openai: {
      apiKey: openaiApiKey || "",
      model: openaiModel,
    },
  };
}

/**
 * Get the global payment configuration instance.
 * This is cached to avoid reloading from environment on every call.
 */
let _config: PaymentConfig | null = null;

export function getPaymentConfig(): PaymentConfig {
  if (!_config) {
    _config = loadPaymentConfig();
  }
  return _config;
}

/**
 * Reset the cached configuration (useful for testing).
 */
export function resetPaymentConfig(): void {
  _config = null;
}
