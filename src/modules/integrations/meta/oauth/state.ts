import "server-only";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { OAuthStateError } from "../../core/integration-errors";
import type { SupportedPlatform } from "../../core/interfaces";

const STATE_MAX_AGE_MS = 10 * 60 * 1000; // 10 minutes

export type OAuthStatePayload = {
  workspaceId: string;
  actorId: string;
  platform: SupportedPlatform;
  timestamp: number;
  nonce: string;
};

function getHmacSecret(): string {
  const secret =
    process.env.CREDENTIAL_ENCRYPTION_KEY ||
    process.env.BETTER_AUTH_SECRET ||
    "fallback-dev-state-signing-key";
  return secret;
}

/**
 * Generates a signed, tamper-proof state parameter.
 */
export function generateOAuthState({
  workspaceId,
  actorId,
  platform,
}: {
  workspaceId: string;
  actorId: string;
  platform: SupportedPlatform;
}): string {
  const payload: OAuthStatePayload = {
    workspaceId,
    actorId,
    platform,
    timestamp: Date.now(),
    nonce: randomBytes(16).toString("hex"),
  };

  const serialized = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = createHmac("sha256", getHmacSecret())
    .update(serialized)
    .digest("base64url");

  return `v1.${serialized}.${signature}`;
}

/**
 * Validates and decodes the OAuth state parameter.
 * Rejects expired, tampered, or mismatched states.
 */
export function validateOAuthState(
  stateString: string | null | undefined,
  expectedWorkspaceId?: string,
): OAuthStatePayload {
  if (!stateString) {
    throw new OAuthStateError("Missing OAuth state parameter.");
  }

  const parts = stateString.split(".");
  if (parts.length !== 3 || parts[0] !== "v1" || !parts[1] || !parts[2]) {
    throw new OAuthStateError("Malformed OAuth state format.");
  }

  const [, serialized, signature] = parts;

  const expectedSignature = createHmac("sha256", getHmacSecret())
    .update(serialized)
    .digest("base64url");

  const sigBuffer = Buffer.from(signature, "utf8");
  const expectedBuffer = Buffer.from(expectedSignature, "utf8");

  if (
    sigBuffer.length !== expectedBuffer.length ||
    !timingSafeEqual(sigBuffer, expectedBuffer)
  ) {
    throw new OAuthStateError("Invalid state signature. State parameter may have been tampered with.");
  }

  let payload: OAuthStatePayload;
  try {
    payload = JSON.parse(Buffer.from(serialized, "base64url").toString("utf8"));
  } catch {
    throw new OAuthStateError("Failed to parse OAuth state payload.");
  }

  if (!payload.workspaceId || !payload.timestamp || !payload.platform) {
    throw new OAuthStateError("Incomplete OAuth state payload.");
  }

  const age = Date.now() - payload.timestamp;
  if (age < 0 || age > STATE_MAX_AGE_MS) {
    throw new OAuthStateError("OAuth state has expired. Please initiate connection again.");
  }

  if (expectedWorkspaceId && payload.workspaceId !== expectedWorkspaceId) {
    throw new OAuthStateError("OAuth state workspace mismatch. Cross-workspace connection rejected.");
  }

  return payload;
}
