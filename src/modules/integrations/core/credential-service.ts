import "server-only";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { integrationCredential } from "@/lib/db/schema";
import {
  encryptCredential,
  decryptCredential,
} from "@/lib/security/encryption";
import { TokenExpiredError } from "./integration-errors";

/**
 * Mask token string for safe logging and diagnostics.
 * Shows prefix and suffix without exposing the secret body.
 */
export function redactToken(token: string | null | undefined): string {
  if (!token) return "[none]";
  if (token.length <= 10) return "••••••••";
  return `${token.slice(0, 6)}••••${token.slice(-4)}`;
}

export type StoreCredentialParams = {
  workspaceId: string;
  socialAccountId: string;
  kind: string;
  accessToken: string;
  expiresAt?: Date | null;
};

export class CredentialService {
  /**
   * Encrypts and securely saves or updates a credential.
   */
  static async storeCredential({
    workspaceId,
    socialAccountId,
    kind,
    accessToken,
    expiresAt,
  }: StoreCredentialParams): Promise<void> {
    const db = getDb();
    const encryptedPayload = encryptCredential(accessToken);

    const existing = await db
      .select({ id: integrationCredential.id })
      .from(integrationCredential)
      .where(
        and(
          eq(integrationCredential.socialAccountId, socialAccountId),
          eq(integrationCredential.kind, kind),
        ),
      )
      .limit(1);

    if (existing.length > 0) {
      await db
        .update(integrationCredential)
        .set({
          encryptedPayload,
          keyVersion: 1,
          expiresAt: expiresAt ?? null,
          updatedAt: new Date(),
        })
        .where(eq(integrationCredential.id, existing[0]!.id));
    } else {
      await db.insert(integrationCredential).values({
        workspaceId,
        socialAccountId,
        kind,
        encryptedPayload,
        keyVersion: 1,
        expiresAt: expiresAt ?? null,
      });
    }
  }

  /**
   * Retrieves and decrypts the credential for a social account.
   * Throws TokenExpiredError if expiresAt is in the past.
   */
  static async getDecryptedToken(
    socialAccountId: string,
    kind = "oauth_token",
  ): Promise<{ token: string; expiresAt: Date | null }> {
    const db = getDb();
    const [record] = await db
      .select({
        encryptedPayload: integrationCredential.encryptedPayload,
        expiresAt: integrationCredential.expiresAt,
      })
      .from(integrationCredential)
      .where(
        and(
          eq(integrationCredential.socialAccountId, socialAccountId),
          eq(integrationCredential.kind, kind),
        ),
      )
      .limit(1);

    if (!record) {
      throw new Error(`Credential not found for account ${socialAccountId} (kind: ${kind})`);
    }

    if (record.expiresAt && record.expiresAt.getTime() < Date.now()) {
      throw new TokenExpiredError();
    }

    const token = decryptCredential(record.encryptedPayload);
    return { token, expiresAt: record.expiresAt };
  }

  /**
   * Deletes credentials associated with an account.
   */
  static async deleteCredentials(socialAccountId: string): Promise<void> {
    const db = getDb();
    await db
      .delete(integrationCredential)
      .where(eq(integrationCredential.socialAccountId, socialAccountId));
  }
}
