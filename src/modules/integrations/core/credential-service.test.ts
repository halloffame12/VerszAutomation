import { describe, it, expect } from "vitest";
import { redactToken } from "./credential-service";
import {
  OAuthStateError,
  TokenExpiredError,
  PermissionMissingError,
  PlatformApiError,
} from "./integration-errors";

describe("Credential Service & Error Invariants", () => {
  it("redacts sensitive tokens in log outputs", () => {
    expect(redactToken("EAAB1234567890abcdef")).toBe("EAAB12••••cdef");
    expect(redactToken("short")).toBe("••••••••");
    expect(redactToken(null)).toBe("[none]");
    expect(redactToken(undefined)).toBe("[none]");
  });

  it("formats integration error classes properly", () => {
    const stateErr = new OAuthStateError("Bad state");
    expect(stateErr.code).toBe("OAUTH_STATE_INVALID");
    expect(stateErr.status).toBe(400);

    const expiredErr = new TokenExpiredError();
    expect(expiredErr.code).toBe("TOKEN_EXPIRED");
    expect(expiredErr.status).toBe(401);

    const permErr = new PermissionMissingError("instagram_content_publish");
    expect(permErr.code).toBe("PERMISSION_MISSING");
    expect(permErr.status).toBe(403);
    expect(permErr.message).toContain("instagram_content_publish");

    const apiErr = new PlatformApiError("Rate limit exceeded", 190, "trace_xyz", { subcode: 463 });
    expect(apiErr.code).toBe("PLATFORM_API_ERROR");
    expect(apiErr.status).toBe(502);
    expect(apiErr.platformStatusCode).toBe(190);
    expect(apiErr.fbTraceId).toBe("trace_xyz");
  });
});
