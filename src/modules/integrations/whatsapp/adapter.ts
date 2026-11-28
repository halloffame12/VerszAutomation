import "server-only";
import { MetaGraphClient } from "../meta/client/graph-client";
import type {
  ConnectionDiagnostics,
  DiscoveredAccount,
  PlatformAdapter,
  SupportedPlatform,
  TokenInfo,
} from "../core/interfaces";
import { WhatsAppBusinessAccountDiscovery } from "./business-accounts";
import {
  WHATSAPP_SCOPES,
  evaluateWhatsAppPermissions,
} from "./permissions";
import { WhatsAppTemplateService } from "./templates";

export class WhatsAppAdapter implements PlatformAdapter {
  readonly platform: SupportedPlatform = "whatsapp";
  readonly name = "WhatsApp Business";
  readonly requiredScopes = WHATSAPP_SCOPES;

  private client: MetaGraphClient;

  constructor(client = new MetaGraphClient()) {
    this.client = client;
  }

  async getAuthorizationUrl(state: string, redirectUri: string): Promise<string> {
    const appId = process.env.META_APP_ID;
    if (!appId) {
      throw new Error("META_APP_ID is not configured in environment variables.");
    }

    const version = process.env.META_GRAPH_API_VERSION || "v23.0";
    const url = new URL(`https://www.facebook.com/${version}/dialog/oauth`);
    url.searchParams.set("client_id", appId);
    url.searchParams.set("redirect_uri", redirectUri);
    url.searchParams.set("state", state);
    url.searchParams.set("scope", this.requiredScopes.join(","));
    url.searchParams.set("response_type", "code");

    return url.toString();
  }

  async discoverAccounts(userToken: TokenInfo): Promise<DiscoveredAccount[]> {
    const debug = await this.client.debugToken(userToken.accessToken);
    const grantedScopes = debug.scopes || [];
    return WhatsAppBusinessAccountDiscovery.discover(this.client, userToken, grantedScopes);
  }

  async checkHealth(
    externalId: string,
    decryptedToken: string,
  ): Promise<ConnectionDiagnostics> {
    try {
      const debug = await this.client.debugToken(decryptedToken);
      const isHealthy = debug.is_valid;
      const expiresAt = debug.expires_at ? new Date(debug.expires_at * 1000) : null;
      const daysUntilExpiration = expiresAt
        ? Math.max(0, Math.floor((expiresAt.getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
        : null;

      const evalPerms = evaluateWhatsAppPermissions(debug.scopes || []);

      return {
        status: isHealthy ? "connected" : "expired",
        tokenHealthy: isHealthy,
        tokenExpiresAt: expiresAt,
        daysUntilExpiration,
        missingPermissions: evalPerms.missingPermissions,
        grantedPermissions: evalPerms.grantedPermissions,
        lastSyncedAt: new Date(),
        errors: isHealthy ? [] : ["WhatsApp access token is expired or revoked by Meta."],
      };
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to inspect WhatsApp token health.";
      return {
        status: "error",
        tokenHealthy: false,
        tokenExpiresAt: null,
        daysUntilExpiration: null,
        missingPermissions: [...this.requiredScopes],
        grantedPermissions: [],
        lastSyncedAt: null,
        errors: [message],
      };
    }
  }

  async syncAccount(
    externalId: string,
    decryptedToken: string,
  ): Promise<{
    displayName: string;
    username?: string | null;
    avatarUrl?: string | null;
    metadata?: Record<string, unknown>;
  }> {
    // externalId could be a Phone Number ID or a WABA ID
    try {
      const phone = await this.client.request<{
        id: string;
        display_phone_number: string;
        verified_name?: string;
        quality_rating?: string;
      }>(`/${externalId}`, {
        params: {
          fields: "id,display_phone_number,verified_name,quality_rating",
        },
        accessToken: decryptedToken,
      });

      return {
        displayName: phone.verified_name || phone.display_phone_number,
        username: phone.display_phone_number,
        avatarUrl: null,
        metadata: {
          phoneNumberId: phone.id,
          displayPhoneNumber: phone.display_phone_number,
          qualityRating: phone.quality_rating,
        },
      };
    } catch {
      // Fallback for WABA container ID
      const waba = await this.client.request<{
        id: string;
        name: string;
        currency?: string;
      }>(`/${externalId}`, {
        params: {
          fields: "id,name,currency",
        },
        accessToken: decryptedToken,
      });

      return {
        displayName: waba.name,
        username: null,
        avatarUrl: null,
        metadata: {
          wabaId: waba.id,
        },
      };
    }
  }

  /**
   * Syncs message templates for a WABA.
   */
  async syncTemplates(wabaId: string, decryptedToken: string) {
    return WhatsAppTemplateService.fetchTemplates(this.client, wabaId, decryptedToken);
  }
}
