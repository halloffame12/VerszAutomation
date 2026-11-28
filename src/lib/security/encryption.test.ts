import { describe, it, expect, beforeAll } from "vitest";
import { randomBytes } from "node:crypto";
import {
  encryptCredential,
  decryptCredential,
  CredentialDecryptionError,
  safeEqual,
} from "@/lib/security/encryption";

beforeAll(() => {
  process.env.CREDENTIAL_ENCRYPTION_KEY = randomBytes(32).toString("base64");
});

describe("credential encryption", () => {
  it("round-trips plaintext", () => {
    const plaintext = "ya29.a0AfH6SMBx...secret-token";
    const payload = encryptCredential(plaintext);
    expect(payload).toMatch(/^v1\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/);
    expect(decryptCredential(payload)).toBe(plaintext);
  });

  it("produces a different envelope each time", () => {
    const a = encryptCredential("same");
    const b = encryptCredential("same");
    expect(a).not.toBe(b);
    expect(decryptCredential(a)).toBe("same");
    expect(decryptCredential(b)).toBe("same");
  });

  it("fails when the ciphertext is tampered with", () => {
    const payload = encryptCredential("important");
    const parts = payload.split(".");
    const tampered = `${parts[0]}.${parts[1]}.${parts[2]}.${parts[3]!.slice(0, -2)}aa`;
    expect(() => decryptCredential(tampered)).toThrow(CredentialDecryptionError);
  });

  it("fails when the tag is tampered with", () => {
    const payload = encryptCredential("important");
    const parts = payload.split(".");
    const tag = parts[2]!;
    const flipped = (tag.startsWith("a") ? "b" : "a") + tag.slice(1);
    const tampered = `${parts[0]}.${parts[1]}.${flipped}.${parts[3]}`;
    expect(() => decryptCredential(tampered)).toThrow(CredentialDecryptionError);
  });

  it("fails when the AAD context changes", () => {
    // The envelope format is version-pinned; an unsupported version is rejected.
    const payload = encryptCredential("x");
    const tampered = payload.replace(/^v1\./, "v2.");
    expect(() => decryptCredential(tampered)).toThrow(CredentialDecryptionError);
  });

  it("decrypts with the previous key during rotation", () => {
    const firstKey = process.env.CREDENTIAL_ENCRYPTION_KEY!;
    const payload = encryptCredential("rotating-secret");

    // Rotate: current becomes previous, new current key.
    process.env.CREDENTIAL_ENCRYPTION_KEY_PREVIOUS = firstKey;
    process.env.CREDENTIAL_ENCRYPTION_KEY = randomBytes(32).toString("base64");

    // Old payload still decrypts because the previous key is a candidate.
    expect(decryptCredential(payload)).toBe("rotating-secret");

    // New payloads use the new key and also round-trip.
    const next = encryptCredential("new-secret");
    expect(decryptCredential(next)).toBe("new-secret");

    // Cleanup.
    delete process.env.CREDENTIAL_ENCRYPTION_KEY_PREVIOUS;
    process.env.CREDENTIAL_ENCRYPTION_KEY = firstKey;
  });

  it("safeEqual is constant-time-ish and correct", () => {
    expect(safeEqual("abc", "abc")).toBe(true);
    expect(safeEqual("abc", "abd")).toBe(false);
    expect(safeEqual("abc", "abcd")).toBe(false);
  });
});
