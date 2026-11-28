import "server-only";
import {
  createCipheriv,
  createDecipheriv,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";

/**
 * Envelope encryption for third-party OAuth tokens.
 *
 * - AES-256-GCM (authenticated encryption)
 * - Random 96-bit IV per message
 * - Versioned payload so keys can rotate without re-encrypting everything
 * - Optional previous key decrypts legacy payloads during rotation
 *
 * Format: v1.<iv>.<tag>.<ciphertext> (base64url segments)
 */

const ALGORITHM = "aes-256-gcm";
const VERSION = "v1";
const AAD = Buffer.from("versz.credentials.v1", "utf8");
const KEY_BYTES = 32;

export class CredentialEncryptionUnavailableError extends Error {
  constructor() {
    super(
      "CREDENTIAL_ENCRYPTION_KEY is not configured. Set a base64-encoded 32-byte key before storing integration credentials.",
    );
    this.name = "CredentialEncryptionUnavailableError";
  }
}

export class CredentialDecryptionError extends Error {
  constructor(message = "Unable to decrypt credential payload.") {
    super(message);
    this.name = "CredentialDecryptionError";
  }
}

function decodeKey(value: string, label: string): Buffer {
  let key: Buffer;
  try {
    key = Buffer.from(value, "base64");
  } catch {
    throw new Error(`${label} is not valid base64.`);
  }
  if (key.length !== KEY_BYTES) {
    throw new Error(`${label} must decode to exactly ${KEY_BYTES} bytes.`);
  }
  return key;
}

function currentKey(): Buffer {
  const raw = process.env.CREDENTIAL_ENCRYPTION_KEY;
  if (!raw) throw new CredentialEncryptionUnavailableError();
  return decodeKey(raw, "CREDENTIAL_ENCRYPTION_KEY");
}

function previousKey(): Buffer | null {
  const raw = process.env.CREDENTIAL_ENCRYPTION_KEY_PREVIOUS;
  if (!raw) return null;
  return decodeKey(raw, "CREDENTIAL_ENCRYPTION_KEY_PREVIOUS");
}

export function isEncryptionConfigured(): boolean {
  return Boolean(process.env.CREDENTIAL_ENCRYPTION_KEY);
}

export function encryptCredential(plaintext: string): string {
  const key = currentKey();
  const iv = randomBytes(12);
  const cipher = createCipheriv(ALGORITHM, key, iv);
  cipher.setAAD(AAD);
  const ciphertext = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();

  return [
    VERSION,
    iv.toString("base64url"),
    tag.toString("base64url"),
    ciphertext.toString("base64url"),
  ].join(".");
}

function decryptWith(key: Buffer, iv: Buffer, tag: Buffer, ciphertext: Buffer): string {
  const decipher = createDecipheriv(ALGORITHM, key, iv);
  decipher.setAAD(AAD);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString("utf8");
}

export function decryptCredential(payload: string): string {
  const parts = payload.split(".");
  if (parts.length !== 4 || parts[0] !== VERSION) {
    throw new CredentialDecryptionError("Unsupported credential envelope format.");
  }

  const [, ivPart, tagPart, dataPart] = parts;
  if (!ivPart || !tagPart || !dataPart) {
    throw new CredentialDecryptionError("Malformed credential envelope.");
  }

  const iv = Buffer.from(ivPart, "base64url");
  const tag = Buffer.from(tagPart, "base64url");
  const ciphertext = Buffer.from(dataPart, "base64url");

  const candidates = [currentKey(), previousKey()].filter((key): key is Buffer => key !== null);

  for (const key of candidates) {
    try {
      return decryptWith(key, iv, tag, ciphertext);
    } catch {
      // Try the next key; only the final failure is reported.
    }
  }

  throw new CredentialDecryptionError(
    "Credential could not be decrypted with any configured key.",
  );
}

/** Constant-time comparison for webhook signatures and tokens. */
export function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a, "utf8");
  const right = Buffer.from(b, "utf8");
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}
