import "server-only";
import {
  PlatformApiError,
  TokenExchangeError,
} from "../../core/integration-errors";
import type { TokenInfo } from "../../core/interfaces";

export type MetaDebugTokenResponse = {
  data: {
    app_id: string;
    type: string;
    application: string;
    data_access_expires_at: number;
    expires_at: number;
    is_valid: boolean;
    issued_at?: number;
    scopes: string[];
    user_id?: string;
    error?: {
      code: number;
      message: string;
      subcode?: number;
    };
  };
};

export class MetaGraphClient {
  private readonly baseUrl: string;
  private readonly appId: string;
  private readonly appSecret: string;
  private readonly apiVersion: string;

  constructor() {
    this.appId = process.env.META_APP_ID || "";
    this.appSecret = process.env.META_APP_SECRET || "";
    this.apiVersion = process.env.META_GRAPH_API_VERSION || "v23.0";
    this.baseUrl = `https://graph.facebook.com/${this.apiVersion}`;
  }

  /**
   * Helper to perform fetch requests against Meta Graph API.
   */
  async request<T>(
    endpoint: string,
    options: {
      method?: "GET" | "POST" | "DELETE";
      params?: Record<string, string | number | boolean | undefined>;
      body?: Record<string, unknown>;
      accessToken?: string;
    } = {},
  ): Promise<T> {
    const url = new URL(
      endpoint.startsWith("http") ? endpoint : `${this.baseUrl}${endpoint.startsWith("/") ? "" : "/"}${endpoint}`,
    );

    if (options.params) {
      for (const [key, val] of Object.entries(options.params)) {
        if (val !== undefined) url.searchParams.set(key, String(val));
      }
    }

    if (options.accessToken) {
      url.searchParams.set("access_token", options.accessToken);
    }

    const headers: Record<string, string> = {
      Accept: "application/json",
    };

    if (options.body) {
      headers["Content-Type"] = "application/json";
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);

    try {
      const response = await fetch(url.toString(), {
        method: options.method || "GET",
        headers,
        body: options.body ? JSON.stringify(options.body) : undefined,
        signal: controller.signal,
      });

      const json = await response.json().catch(() => null);

      if (!response.ok || (json && json.error)) {
        const error = json?.error;
        throw new PlatformApiError(
          error?.message || `Meta Graph API error (${response.status})`,
          error?.code || response.status,
          error?.fbtrace_id,
          error,
        );
      }

      return json as T;
    } catch (err: unknown) {
      if (err instanceof PlatformApiError) throw err;
      if (err instanceof Error && err.name === "AbortError") {
        throw new PlatformApiError("Meta Graph API request timed out after 15 seconds.");
      }
      const message = err instanceof Error ? err.message : String(err);
      throw new PlatformApiError(`Network error communicating with Meta: ${message}`);
    } finally {
      clearTimeout(timeout);
    }
  }

  /**
   * Exchanges an OAuth authorization code for a short-lived user access token.
   */
  async exchangeCodeForToken(
    code: string,
    redirectUri: string,
  ): Promise<{ accessToken: string; tokenType: string; expiresIn: number }> {
    if (!this.appId || !this.appSecret) {
      throw new TokenExchangeError(
        "Meta App credentials (META_APP_ID, META_APP_SECRET) are not configured.",
      );
    }

    try {
      const result = await this.request<{
        access_token: string;
        token_type: string;
        expires_in: number;
      }>("/oauth/access_token", {
        params: {
          client_id: this.appId,
          client_secret: this.appSecret,
          redirect_uri: redirectUri,
          code,
        },
      });

      return {
        accessToken: result.access_token,
        tokenType: result.token_type,
        expiresIn: result.expires_in,
      };
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Token exchange failed";
      throw new TokenExchangeError(message, err);
    }
  }

  /**
   * Exchanges a short-lived user token for a long-lived (~60 days) user access token.
   */
  async getLongLivedUserToken(shortLivedToken: string): Promise<TokenInfo> {
    if (!this.appId || !this.appSecret) {
      return {
        accessToken: shortLivedToken,
        expiresAt: new Date(Date.now() + 60 * 60 * 1000),
        isLongLived: false,
      };
    }

    try {
      const result = await this.request<{
        access_token: string;
        token_type: string;
        expires_in: number;
      }>("/oauth/access_token", {
        params: {
          grant_type: "fb_exchange_token",
          client_id: this.appId,
          client_secret: this.appSecret,
          fb_exchange_token: shortLivedToken,
        },
      });

      const expiresAt = result.expires_in
        ? new Date(Date.now() + result.expires_in * 1000)
        : null;

      return {
        accessToken: result.access_token,
        tokenType: result.token_type,
        expiresAt,
        isLongLived: true,
      };
    } catch {
      // Fallback to the short-lived token if exchange fails
      return {
        accessToken: shortLivedToken,
        expiresAt: new Date(Date.now() + 60 * 60 * 1000),
        isLongLived: false,
      };
    }
  }

  /**
   * Inspects and validates a token using Meta's debug_token endpoint.
   */
  async debugToken(inputToken: string): Promise<MetaDebugTokenResponse["data"]> {
    const appAccessToken = `${this.appId}|${this.appSecret}`;
    const result = await this.request<MetaDebugTokenResponse>("/debug_token", {
      params: {
        input_token: inputToken,
        access_token: appAccessToken,
      },
    });

    return result.data;
  }
}
