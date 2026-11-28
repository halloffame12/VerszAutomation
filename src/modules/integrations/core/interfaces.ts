import "server-only";

export type SupportedPlatform = "instagram" | "facebook" | "whatsapp";

export type ConnectionStatus = "pending" | "connected" | "expired" | "revoked" | "error";

export type TokenInfo = {
  accessToken: string;
  tokenType?: string;
  expiresAt?: Date | null;
  scopes?: string[];
  issuedAt?: Date;
  isLongLived?: boolean;
};

export type DiscoveredAccount = {
  platform: SupportedPlatform;
  externalId: string;
  displayName: string;
  username?: string | null;
  avatarUrl?: string | null;
  accountType?: string | null;
  tokenInfo: TokenInfo;
  scopes: string[];
  metadata?: Record<string, unknown>;
  permissions?: Array<{ permission: string; granted: boolean }>;
};

export type ConnectionDiagnostics = {
  status: ConnectionStatus;
  tokenHealthy: boolean;
  tokenExpiresAt: Date | null;
  daysUntilExpiration: number | null;
  missingPermissions: string[];
  grantedPermissions: string[];
  lastSyncedAt: Date | null;
  errors?: string[];
};

export interface PlatformAdapter {
  readonly platform: SupportedPlatform;
  readonly name: string;
  readonly requiredScopes: readonly string[];

  /**
   * Generates the authorization initiation URL.
   */
  getAuthorizationUrl(state: string, redirectUri: string): Promise<string>;

  /**
   * Discovers accounts that can be connected from an exchanged user access token.
   */
  discoverAccounts(userToken: TokenInfo): Promise<DiscoveredAccount[]>;

  /**
   * Validates account health, token status, and permissions.
   */
  checkHealth(
    externalId: string,
    decryptedToken: string,
  ): Promise<ConnectionDiagnostics>;

  /**
   * Synchronizes account metadata and refreshed details.
   */
  syncAccount(
    externalId: string,
    decryptedToken: string,
  ): Promise<{
    displayName: string;
    username?: string | null;
    avatarUrl?: string | null;
    metadata?: Record<string, unknown>;
  }>;
}
