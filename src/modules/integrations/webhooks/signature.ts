import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Validates Meta X-Hub-Signature-256 header against raw payload.
 *
 * Header format: "sha256=<hex-digest>"
 */
export function verifyMetaSignature({
  rawBody,
  signatureHeader,
  secret,
}: {
  rawBody: string | Buffer;
  signatureHeader: string | null | undefined;
  secret: string;
}): boolean {
  if (!signatureHeader || !secret) {
    return false;
  }

  const prefix = "sha256=";
  if (!signatureHeader.startsWith(prefix)) {
    return false;
  }

  const providedHash = signatureHeader.slice(prefix.length).trim();
  const calculatedHash = createHmac("sha256", secret)
    .update(rawBody)
    .digest("hex");

  const providedBuffer = Buffer.from(providedHash, "utf8");
  const calculatedBuffer = Buffer.from(calculatedHash, "utf8");

  if (providedBuffer.length !== calculatedBuffer.length) {
    return false;
  }

  return timingSafeEqual(providedBuffer, calculatedBuffer);
}
