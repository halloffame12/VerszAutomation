import { describe, it, expect } from "vitest";
import { createHmac } from "node:crypto";
import { verifyMetaSignature } from "./signature";
import { verifyMetaWebhookChallenge } from "./verification";
import { WebhookDeduplication } from "./deduplication";

describe("Webhook Signature & Verification", () => {
  const secret = "test_webhook_app_secret_123456789";
  const payload = JSON.stringify({
    object: "page",
    entry: [
      {
        id: "1029384756",
        time: 1700000000,
        messaging: [{ sender: { id: "cust_1" }, message: { text: "Hello Versz" } }],
      },
    ],
  });

  it("verifies a valid X-Hub-Signature-256 header", () => {
    const validHash = createHmac("sha256", secret).update(payload).digest("hex");
    const header = `sha256=${validHash}`;

    const isValid = verifyMetaSignature({
      rawBody: payload,
      signatureHeader: header,
      secret,
    });

    expect(isValid).toBe(true);
  });

  it("rejects an invalid signature", () => {
    const invalidHeader = "sha256=abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890";
    const isValid = verifyMetaSignature({
      rawBody: payload,
      signatureHeader: invalidHeader,
      secret,
    });

    expect(isValid).toBe(false);
  });

  it("rejects missing signature or missing secret", () => {
    expect(verifyMetaSignature({ rawBody: payload, signatureHeader: null, secret })).toBe(false);
    expect(verifyMetaSignature({ rawBody: payload, signatureHeader: "sha256=123", secret: "" })).toBe(false);
    expect(verifyMetaSignature({ rawBody: payload, signatureHeader: "invalid_prefix_123", secret })).toBe(false);
  });

  it("validates GET challenge verification parameters", () => {
    const verifyToken = "my_custom_webhook_token";
    const challenge = "1158201444";

    const success = verifyMetaWebhookChallenge({
      mode: "subscribe",
      verifyToken,
      challenge,
      expectedVerifyToken: verifyToken,
    });

    expect(success.ok).toBe(true);
    expect(success.challenge).toBe(challenge);

    const failWrongToken = verifyMetaWebhookChallenge({
      mode: "subscribe",
      verifyToken: "wrong_token",
      challenge,
      expectedVerifyToken: verifyToken,
    });
    expect(failWrongToken.ok).toBe(false);

    const failWrongMode = verifyMetaWebhookChallenge({
      mode: "other",
      verifyToken,
      challenge,
      expectedVerifyToken: verifyToken,
    });
    expect(failWrongMode.ok).toBe(false);
  });

  it("generates deterministic event hashes for deduplication", () => {
    const hash1 = WebhookDeduplication.generateEventId("meta", { id: 1, text: "hi" });
    const hash2 = WebhookDeduplication.generateEventId("meta", { id: 1, text: "hi" });
    const hash3 = WebhookDeduplication.generateEventId("meta", { id: 2, text: "different" });

    expect(hash1).toBe(hash2);
    expect(hash1).not.toBe(hash3);
    expect(hash1).toMatch(/^[a-f0-9]{64}$/);
  });
});
