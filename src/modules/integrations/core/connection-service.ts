import "server-only";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import {
  auditLog,
  integrationPermission,
  integrationSyncLog,
  socialAccount,
} from "@/lib/db/schema";
import { CredentialService } from "./credential-service";
import type {
  ConnectionDiagnostics,
  ConnectionStatus,
  DiscoveredAccount,
  SupportedPlatform,
} from "./interfaces";
import { IntegrationRegistry } from "./registry";
import { IntegrationError } from "./integration-errors";

export class ConnectionService {
  /**
   * Connects a discovered platform account to a specific workspace.
   */
  static async connectAccount({
    workspaceId,
    actorId,
    account,
  }: {
    workspaceId: string;
    actorId: string;
    account: DiscoveredAccount;
  }): Promise<{ id: string; displayName: string }> {
    const db = getDb();
    const now = new Date();

    // 1. Insert or update social_account
    const existing = await db
      .select({ id: socialAccount.id })
      .from(socialAccount)
      .where(
        and(
          eq(socialAccount.workspaceId, workspaceId),
          eq(socialAccount.platform, account.platform),
          eq(socialAccount.externalId, account.externalId),
        ),
      )
      .limit(1);

    let accountId: string;

    if (existing.length > 0) {
      accountId = existing[0]!.id;
      await db
        .update(socialAccount)
        .set({
          displayName: account.displayName,
          username: account.username ?? null,
          avatarUrl: account.avatarUrl ?? null,
          accountType: account.accountType ?? null,
          status: "connected",
          tokenExpiresAt: account.tokenInfo.expiresAt ?? null,
          scopes: account.scopes,
          lastSyncedAt: now,
          metadata: account.metadata ?? {},
          updatedAt: now,
        })
        .where(eq(socialAccount.id, accountId));
    } else {
      const [inserted] = await db
        .insert(socialAccount)
        .values({
          workspaceId,
          platform: account.platform,
          externalId: account.externalId,
          displayName: account.displayName,
          username: account.username ?? null,
          avatarUrl: account.avatarUrl ?? null,
          accountType: account.accountType ?? null,
          status: "connected",
          tokenExpiresAt: account.tokenInfo.expiresAt ?? null,
          scopes: account.scopes,
          lastSyncedAt: now,
          metadata: account.metadata ?? {},
        })
        .returning({ id: socialAccount.id });

      if (!inserted) {
        throw new IntegrationError("Failed to insert connected account record.");
      }
      accountId = inserted.id;
    }

    // 2. Encrypt & store credential
    const credentialKind =
      account.platform === "facebook" ? "page_access_token" : "oauth_token";

    await CredentialService.storeCredential({
      workspaceId,
      socialAccountId: accountId,
      kind: credentialKind,
      accessToken: account.tokenInfo.accessToken,
      expiresAt: account.tokenInfo.expiresAt,
    });

    // 3. Track permissions if provided
    if (account.permissions && account.permissions.length > 0) {
      for (const perm of account.permissions) {
        await db
          .insert(integrationPermission)
          .values({
            socialAccountId: accountId,
            permission: perm.permission,
            granted: perm.granted,
          })
          .onConflictDoUpdate({
            target: [integrationPermission.socialAccountId, integrationPermission.permission],
            set: { granted: perm.granted },
          });
      }
    }

    // 4. Audit log
    await db.insert(auditLog).values({
      workspaceId,
      actorId,
      action: "integration.connected",
      targetType: "social_account",
      targetId: accountId,
      metadata: {
        platform: account.platform,
        externalId: account.externalId,
        displayName: account.displayName,
        username: account.username,
      },
    });

    return { id: accountId, displayName: account.displayName };
  }

  /**
   * Runs diagnostics for a given social account.
   */
  static async getDiagnostics(
    workspaceId: string,
    accountId: string,
  ): Promise<ConnectionDiagnostics> {
    const db = getDb();
    const [account] = await db
      .select()
      .from(socialAccount)
      .where(and(eq(socialAccount.id, accountId), eq(socialAccount.workspaceId, workspaceId)))
      .limit(1);

    if (!account) {
      throw new IntegrationError("Social account not found.");
    }

    const adapter = IntegrationRegistry.get(account.platform as SupportedPlatform);
    if (!adapter) {
      return {
        status: account.status as ConnectionStatus,
        tokenHealthy: false,
        tokenExpiresAt: account.tokenExpiresAt,
        daysUntilExpiration: null,
        missingPermissions: [],
        grantedPermissions: account.scopes ?? [],
        lastSyncedAt: account.lastSyncedAt,
        errors: [`Adapter not found for platform: ${account.platform}`],
      };
    }

    try {
      const credentialKind =
        account.platform === "facebook" ? "page_access_token" : "oauth_token";
      const { token } = await CredentialService.getDecryptedToken(account.id, credentialKind);
      return await adapter.checkHealth(account.externalId, token);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to inspect token health.";
      return {
        status: "error",
        tokenHealthy: false,
        tokenExpiresAt: account.tokenExpiresAt,
        daysUntilExpiration: null,
        missingPermissions: [],
        grantedPermissions: account.scopes ?? [],
        lastSyncedAt: account.lastSyncedAt,
        errors: [message],
      };
    }
  }

  /**
   * Syncs account details from platform.
   */
  static async syncAccount(
    workspaceId: string,
    accountId: string,
  ): Promise<void> {
    const db = getDb();
    const startTime = Date.now();

    const [account] = await db
      .select()
      .from(socialAccount)
      .where(and(eq(socialAccount.id, accountId), eq(socialAccount.workspaceId, workspaceId)))
      .limit(1);

    if (!account) {
      throw new IntegrationError("Social account not found.");
    }

    const adapter = IntegrationRegistry.get(account.platform as SupportedPlatform);
    if (!adapter) {
      throw new IntegrationError(`Unsupported platform: ${account.platform}`);
    }

    const credentialKind =
      account.platform === "facebook" ? "page_access_token" : "oauth_token";

    try {
      const { token } = await CredentialService.getDecryptedToken(account.id, credentialKind);
      const synced = await adapter.syncAccount(account.externalId, token);

      await db
        .update(socialAccount)
        .set({
          displayName: synced.displayName,
          username: synced.username ?? account.username,
          avatarUrl: synced.avatarUrl ?? account.avatarUrl,
          metadata: { ...account.metadata, ...(synced.metadata ?? {}) },
          lastSyncedAt: new Date(),
          status: "connected",
          updatedAt: new Date(),
        })
        .where(eq(socialAccount.id, account.id));

      await db.insert(integrationSyncLog).values({
        workspaceId,
        socialAccountId: account.id,
        direction: "inbound",
        status: "succeeded",
        message: "Account metadata synchronized successfully.",
        durationMs: Date.now() - startTime,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Sync failed";
      await db.insert(integrationSyncLog).values({
        workspaceId,
        socialAccountId: account.id,
        direction: "inbound",
        status: "failed",
        message,
        durationMs: Date.now() - startTime,
      });
      throw err;
    }
  }

  /**
   * Disconnects an account and securely deletes stored credentials.
   */
  static async disconnectAccount(
    workspaceId: string,
    accountId: string,
    actorId: string,
  ): Promise<{ displayName: string; platform: string }> {
    const db = getDb();

    const [removed] = await db
      .delete(socialAccount)
      .where(and(eq(socialAccount.id, accountId), eq(socialAccount.workspaceId, workspaceId)))
      .returning({
        id: socialAccount.id,
        displayName: socialAccount.displayName,
        platform: socialAccount.platform,
      });

    if (!removed) {
      throw new IntegrationError("Account not found in this workspace.");
    }

    await db.insert(auditLog).values({
      workspaceId,
      actorId,
      action: "integration.disconnected",
      targetType: "social_account",
      targetId: removed.id,
      metadata: { platform: removed.platform, displayName: removed.displayName },
    });

    return removed;
  }
}
