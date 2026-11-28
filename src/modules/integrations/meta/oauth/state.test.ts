import { describe, it, expect, beforeAll } from "vitest";
import { createHmac, randomBytes } from "node:crypto";
import {
  generateOAuthState,
  validateOAuthState,
} from "./state";
import { OAuthStateError } from "../../core/integration-errors";

beforeAll(() => {
  process.env.CREDENTIAL_ENCRYPTION_KEY = randomBytes(32).toString("base64");
});

describe("OAuth State Management", () => {
  const workspaceId = "11111111-1111-1111-1111-111111111111";
  const actorId = "user_test_123";

  it("generates and successfully validates an OAuth state", () => {
    const state = generateOAuthState({
      workspaceId,
      actorId,
      platform: "instagram",
    });

    expect(state).toMatch(/^v1\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/);

    const payload = validateOAuthState(state, workspaceId);
    expect(payload.workspaceId).toBe(workspaceId);
    expect(payload.actorId).toBe(actorId);
    expect(payload.platform).toBe("instagram");
    expect(payload.nonce).toBeDefined();
    expect(payload.timestamp).toBeLessThanOrEqual(Date.now());
  });

  it("rejects state when expected workspaceId does not match", () => {
    const state = generateOAuthState({
      workspaceId,
      actorId,
      platform: "facebook",
    });

    const otherWorkspaceId = "22222222-2222-2222-2222-222222222222";
    expect(() => validateOAuthState(state, otherWorkspaceId)).toThrow(OAuthStateError);
    expect(() => validateOAuthState(state, otherWorkspaceId)).toThrow(/workspace mismatch/i);
  });

  it("rejects expired state", () => {
    const oldTimestamp = Date.now() - 11 * 60 * 1000; // 11 mins ago (> 10 min window)
    const payload = {
      workspaceId,
      actorId,
      platform: "whatsapp",
      timestamp: oldTimestamp,
      nonce: "123456",
    };

    const serialized = Buffer.from(JSON.stringify(payload)).toString("base64url");
    const signature = createHmac("sha256", process.env.CREDENTIAL_ENCRYPTION_KEY!)
      .update(serialized)
      .digest("base64url");

    const expiredState = `v1.${serialized}.${signature}`;

    expect(() => validateOAuthState(expiredState)).toThrow(OAuthStateError);
    expect(() => validateOAuthState(expiredState)).toThrow(/expired/i);
  });

  it("rejects tampered state payload", () => {
    const state = generateOAuthState({
      workspaceId,
      actorId,
      platform: "instagram",
    });

    const parts = state.split(".");
    // Modify one character in serialized payload
    const tamperedPayload = parts[1]!.slice(0, -2) + "ab";
    const tamperedState = `${parts[0]}.${tamperedPayload}.${parts[2]}`;

    expect(() => validateOAuthState(tamperedState)).toThrow(OAuthStateError);
    expect(() => validateOAuthState(tamperedState)).toThrow(/Invalid state signature/i);
  });

  it("rejects tampered state signature", () => {
    const state = generateOAuthState({
      workspaceId,
      actorId,
      platform: "instagram",
    });

    const parts = state.split(".");
    const signature = parts[2]!;
    const tamperedSig = signature.slice(0, -1) + (signature.endsWith("a") ? "b" : "a");
    const tamperedState = `${parts[0]}.${parts[1]}.${tamperedSig}`;

    expect(() => validateOAuthState(tamperedState)).toThrow(OAuthStateError);
  });

  it("rejects malformed or empty state", () => {
    expect(() => validateOAuthState(null)).toThrow(OAuthStateError);
    expect(() => validateOAuthState("")).toThrow(OAuthStateError);
    expect(() => validateOAuthState("not-a-state")).toThrow(OAuthStateError);
    expect(() => validateOAuthState("v2.payload.signature")).toThrow(OAuthStateError);
  });
});
