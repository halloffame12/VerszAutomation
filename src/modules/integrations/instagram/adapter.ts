import "server-only";
import { MetaGraphClient } from "../meta/client/graph-client";
import type {
  ConnectionDiagnostics,
  DiscoveredAccount,
  PlatformAdapter,
  SupportedPlatform,
  TokenInfo,
} from "../core/interfaces";
import { InstagramAccountDiscovery } from "./accounts";
import {
  INSTAGRAM_SCOPES,
  evaluateInstagramPermissions,
} from "./permissions";

export class InstagramAdapter implements PlatformAdapter {
  readonly platform: SupportedPlatform = "instagram";
  readonly name = "Instagram";
  readonly requiredScopes = INSTAGRAM_SCOPES;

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
    return InstagramAccountDiscovery.discover(this.client, userToken, grantedScopes);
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

      const evalPerms = evaluateInstagramPermissions(debug.scopes || []);

      return {
        status: isHealthy ? "connected" : "expired",
        tokenHealthy: isHealthy,
        tokenExpiresAt: expiresAt,
        daysUntilExpiration,
        missingPermissions: evalPerms.missingPermissions,
        grantedPermissions: evalPerms.grantedPermissions,
        lastSyncedAt: new Date(),
        errors: isHealthy ? [] : ["Access token is expired or revoked by Meta."],
      };
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to inspect token health.";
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
      username?: string;
      name?: string;
      profile_picture_url?: string;
      followers_count?: number;
      media_count?: number;
    }>(`/${externalId}`, {
      params: {
        fields: "id,username,name,profile_picture_url,followers_count,media_count",
      },
      accessToken: decryptedToken,
    });

    return {
      displayName: data.name || data.username || "Instagram Account",
      username: data.username || null,
      avatarUrl: data.profile_picture_url || null,
      metadata: {
        followersCount: data.followers_count ?? null,
        mediaCount: data.media_count ?? null,
      },
    };
  }
}
