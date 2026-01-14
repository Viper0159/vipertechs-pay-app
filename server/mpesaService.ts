/**
 * M-Pesa Express (STK Push) integration service using Daraja 3.0 API.
 * Handles authentication, STK Push requests, and transaction status queries.
 */

import axios, { AxiosInstance } from "axios";
import { getPaymentConfig } from "./config";

export interface MpesaAuthResponse {
  access_token: string;
  expires_in: number;
}

export interface MpesaSTKPushRequest {
  BusinessShortCode: string;
  Password: string;
  Timestamp: string;
  TransactionType: string;
  Amount: number;
  PartyA: string;
  PartyB: string;
  PhoneNumber: string;
  CallBackURL: string;
  AccountReference: string;
  TransactionDesc: string;
}

export interface MpesaSTKPushResponse {
  MerchantRequestID: string;
  CheckoutRequestID: string;
  ResponseCode: string;
  ResponseDescription: string;
  CustomerMessage: string;
}

export interface MpesaStatusQueryRequest {
  BusinessShortCode: string;
  Password: string;
  Timestamp: string;
  CheckoutRequestID: string;
}

export interface MpesaStatusQueryResponse {
  ResponseCode: string;
  ResponseDescription: string;
  MerchantRequestID: string;
  CheckoutRequestID: string;
  ResultCode?: string;
  ResultDesc?: string;
}

class MpesaService {
  private axiosInstance: AxiosInstance;
  private accessToken: string | null = null;
  private tokenExpiry: number = 0;

  constructor() {
    const config = getPaymentConfig();
    this.axiosInstance = axios.create({
      baseURL: config.daraja.baseUrl,
      timeout: 10000,
    });
  }

  /**
   * Generate a new access token from Daraja 3.0 API.
   */
  async authenticate(): Promise<string> {
    try {
      const config = getPaymentConfig();

      // Check if token is still valid
      if (this.accessToken && Date.now() < this.tokenExpiry) {
        return this.accessToken;
      }

      const credentials = Buffer.from(
        `${config.daraja.consumerKey}:${config.daraja.consumerSecret}`
      ).toString("base64");

      const response = await this.axiosInstance.get<MpesaAuthResponse>(
        "/oauth/v1/generate",
        {
          headers: {
            Authorization: `Basic ${credentials}`,
          },
        }
      );

      this.accessToken = response.data.access_token;
      // Set expiry to 55 minutes (token lasts 60 minutes)
      this.tokenExpiry = Date.now() + response.data.expires_in * 1000 - 5 * 60 * 1000;

      return this.accessToken;
    } catch (error) {
      const errorMessage = axios.isAxiosError(error)
        ? error.response?.data?.error_description || error.message
        : String(error);
      throw new Error(`M-Pesa authentication failed: ${errorMessage}`);
    }
  }

  /**
   * Initiate an STK Push request to send a payment prompt to the customer's phone.
   */
  async initiateSTKPush(request: MpesaSTKPushRequest): Promise<MpesaSTKPushResponse> {
    try {
      const token = await this.authenticate();

      const response = await this.axiosInstance.post<MpesaSTKPushResponse>(
        "/mpesa/stkpush/v1/processrequest",
        request,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      return response.data;
    } catch (error) {
      const errorMessage = axios.isAxiosError(error)
        ? error.response?.data?.errorMessage || error.message
        : String(error);
      throw new Error(`STK Push request failed: ${errorMessage}`);
    }
  }

  /**
   * Query the status of a previously initiated STK Push request.
   */
  async queryTransactionStatus(request: MpesaStatusQueryRequest): Promise<MpesaStatusQueryResponse> {
    try {
      const token = await this.authenticate();

      const response = await this.axiosInstance.post<MpesaStatusQueryResponse>(
        "/mpesa/transactionstatus/v1/query",
        request,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      return response.data;
    } catch (error) {
      const errorMessage = axios.isAxiosError(error)
        ? error.response?.data?.errorMessage || error.message
        : String(error);
      throw new Error(`Transaction status query failed: ${errorMessage}`);
    }
  }

  /**
   * Build the password for M-Pesa authentication.
   * Password = Base64(ShortCode + Passkey + Timestamp)
   */
  static buildPassword(shortCode: string, passkey: string, timestamp: string): string {
    const passwordString = shortCode + passkey + timestamp;
    return Buffer.from(passwordString).toString("base64");
  }

  /**
   * Get current timestamp in the format required by M-Pesa (YYYYMMDDHHmmss).
   */
  static getCurrentTimestamp(): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    const hours = String(now.getHours()).padStart(2, "0");
    const minutes = String(now.getMinutes()).padStart(2, "0");
    const seconds = String(now.getSeconds()).padStart(2, "0");

    return `${year}${month}${day}${hours}${minutes}${seconds}`;
  }
}

// Export singleton instance
export const mpesaService = new MpesaService();

/**
 * Helper function to create an STK Push request with all required parameters.
 */
export function createSTKPushRequest(
  phoneNumber: string,
  amount: number,
  accountReference: string,
  transactionDesc: string,
  callbackUrl: string
): MpesaSTKPushRequest {
  const config = getPaymentConfig();
  const timestamp = MpesaService.getCurrentTimestamp();
  const password = MpesaService.buildPassword(
    config.daraja.businessShortCode,
    config.daraja.passkey,
    timestamp
  );

  return {
    BusinessShortCode: config.daraja.businessShortCode,
    Password: password,
    Timestamp: timestamp,
    TransactionType: "CustomerPayBillOnline",
    Amount: amount,
    PartyA: phoneNumber,
    PartyB: config.daraja.businessShortCode,
    PhoneNumber: phoneNumber,
    CallBackURL: callbackUrl,
    AccountReference: accountReference,
    TransactionDesc: transactionDesc,
  };
}
