/**
 * Airtel Money Collection (USSD Push) integration service.
 * Handles authentication, payment collection requests, and transaction status queries.
 */

import axios, { AxiosInstance } from "axios";
import { getPaymentConfig } from "./config";

export interface AirtelAuthResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
}

export interface AirtelCollectionRequest {
  reference: string;
  subscriber_msisdn: string;
  amount: number;
  currency: string;
  callback_url: string;
  description: string;
}

export interface AirtelCollectionResponse {
  status: string;
  message: string;
  data?: {
    transaction_id: string;
    status: string;
  };
}

export interface AirtelStatusQueryRequest {
  reference: string;
}

export interface AirtelStatusQueryResponse {
  status: string;
  message: string;
  data?: {
    transaction_id: string;
    status: string;
    amount: number;
    currency: string;
  };
}

class AirtelService {
  private axiosInstance: AxiosInstance;
  private accessToken: string | null = null;
  private tokenExpiry: number = 0;

  constructor() {
    const config = getPaymentConfig();
    this.axiosInstance = axios.create({
      baseURL: config.airtel.baseUrl,
      timeout: 10000,
    });
  }

  /**
   * Generate a new access token from Airtel Money API.
   */
  async authenticate(): Promise<string> {
    try {
      const config = getPaymentConfig();

      // Check if token is still valid
      if (this.accessToken && Date.now() < this.tokenExpiry) {
        return this.accessToken;
      }

      const credentials = Buffer.from(
        `${config.airtel.clientId}:${config.airtel.clientSecret}`
      ).toString("base64");

      const response = await this.axiosInstance.post<AirtelAuthResponse>(
        "/auth/oauth2/token",
        { grant_type: "client_credentials" },
        {
          headers: {
            Authorization: `Basic ${credentials}`,
            "Content-Type": "application/x-www-form-urlencoded",
          },
        }
      );

      this.accessToken = response.data.access_token;
      // Set expiry to 55 minutes (token lasts 60 minutes)
      this.tokenExpiry = Date.now() + response.data.expires_in * 1000 - 5 * 60 * 1000;

      return this.accessToken;
    } catch (error) {
      const errorMessage = axios.isAxiosError(error)
        ? error.response?.data?.message || error.message
        : String(error);
      throw new Error(`Airtel authentication failed: ${errorMessage}`);
    }
  }

  /**
   * Initiate a collection request (USSD Push) to send a payment prompt to the customer's phone.
   */
  async initiateCollection(request: AirtelCollectionRequest): Promise<AirtelCollectionResponse> {
    try {
      const token = await this.authenticate();
      const config = getPaymentConfig();

      const payload = {
        reference: request.reference,
        subscriber_msisdn: request.subscriber_msisdn,
        amount: request.amount,
        currency: request.currency,
        callback_url: request.callback_url,
        description: request.description,
      };

      const response = await this.axiosInstance.post<AirtelCollectionResponse>(
        "/merchant/v2/payments/",
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            "X-Country": "KE",
            "X-Merchant-Id": config.airtel.clientId,
          },
        }
      );

      return response.data;
    } catch (error) {
      const errorMessage = axios.isAxiosError(error)
        ? error.response?.data?.message || error.message
        : String(error);
      throw new Error(`Collection request failed: ${errorMessage}`);
    }
  }

  /**
   * Query the status of a previously initiated collection request.
   */
  async queryTransactionStatus(
    request: AirtelStatusQueryRequest
  ): Promise<AirtelStatusQueryResponse> {
    try {
      const token = await this.authenticate();
      const config = getPaymentConfig();

      const response = await this.axiosInstance.get<AirtelStatusQueryResponse>(
        `/merchant/v2/payments/${request.reference}/`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            "X-Country": "KE",
            "X-Merchant-Id": config.airtel.clientId,
          },
        }
      );

      return response.data;
    } catch (error) {
      const errorMessage = axios.isAxiosError(error)
        ? error.response?.data?.message || error.message
        : String(error);
      throw new Error(`Transaction status query failed: ${errorMessage}`);
    }
  }
}

// Export singleton instance
export const airtelService = new AirtelService();

/**
 * Helper function to create a collection request with all required parameters.
 */
export function createCollectionRequest(
  phoneNumber: string,
  amount: number,
  reference: string,
  description: string,
  callbackUrl: string
): AirtelCollectionRequest {
  return {
    reference,
    subscriber_msisdn: phoneNumber,
    amount,
    currency: "KES",
    callback_url: callbackUrl,
    description,
  };
}
