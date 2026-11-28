import "server-only";
import { MetaGraphClient } from "../meta/client/graph-client";
import type {
  ConnectionDiagnostics,
  DiscoveredAccount,
  PlatformAdapter,
  SupportedPlatform,
  TokenInfo,
} from "../core/interfaces";
import { FacebookPageDiscovery } from "./pages";
import {
  FACEBOOK_SCOPES,
  evaluateFacebookPermissions,
} from "./permissions";

export class FacebookAdapter implements PlatformAdapter {
  readonly platform: SupportedPlatform = "facebook";
  readonly name = "Facebook";
  readonly requiredScopes = FACEBOOK_SCOPES;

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
    return FacebookPageDiscovery.discover(this.client, userToken, grantedScopes);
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

      const evalPerms = evaluateFacebookPermissions(debug.scopes || []);

      return {
        status: isHealthy ? "connected" : "expired",
        tokenHealthy: isHealthy,
        tokenExpiresAt: expiresAt,
        daysUntilExpiration,
        missingPermissions: evalPerms.missingPermissions,
        grantedPermissions: evalPerms.grantedPermissions,
        lastSyncedAt: new Date(),
        errors: isHealthy ? [] : ["Page access token is expired or revoked by Meta."],
      };
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to inspect Page token health.";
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
    const data = await this.client.request<{
      id: string;
      name: string;
      category?: string;
      picture?: { data?: { url?: string } };
    }>(`/${externalId}`, {
      params: {
        fields: "id,name,category,picture{url}",
      },
      accessToken: decryptedToken,
    });

    return {
      displayName: data.name,
      username: null,
      avatarUrl: data.picture?.data?.url || null,
      metadata: {
        category: data.category,
      },
    };
  }
}
