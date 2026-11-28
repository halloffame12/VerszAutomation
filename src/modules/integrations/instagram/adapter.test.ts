import { describe, it, expect, vi } from "vitest";
import { evaluateInstagramPermissions, INSTAGRAM_SCOPES } from "./permissions";
import { InstagramAdapter } from "./adapter";

describe("Instagram Adapter & Permissions", () => {
  it("identifies granted and missing Instagram permissions", () => {
    const full = evaluateInstagramPermissions([...INSTAGRAM_SCOPES]);
    expect(full.allGranted).toBe(true);
    expect(full.missingPermissions.length).toBe(0);

    const partial = evaluateInstagramPermissions(["instagram_basic", "pages_show_list"]);
    expect(partial.allGranted).toBe(false);
    expect(partial.missingPermissions).toContain("instagram_content_publish");
    expect(partial.missingPermissions).toContain("instagram_manage_messages");
  });

  it("constructs correct OAuth authorization URL", async () => {
    process.env.META_APP_ID = "123456789012345";
    process.env.META_GRAPH_API_VERSION = "v23.0";

    const adapter = new InstagramAdapter();
    const url = await adapter.getAuthorizationUrl("test_state_param", "https://example.com/callback");

    expect(url).toContain("https://www.facebook.com/v23.0/dialog/oauth");
    expect(url).toContain("client_id=123456789012345");
    expect(url).toContain("state=test_state_param");
    expect(url).toContain("scope=instagram_basic");
    expect(url).toContain("response_type=code");
  });

  it("checks token health with mocked debugToken response", async () => {
    const mockClient = {
      debugToken: vi.fn().mockResolvedValue({
        is_valid: true,
        expires_at: Math.floor(Date.now() / 1000) + 86400 * 30,
        scopes: [...INSTAGRAM_SCOPES],
      }),
    };

    const adapter = new InstagramAdapter(mockClient as unknown as import("../meta/client/graph-client").MetaGraphClient);
    const health = await adapter.checkHealth("ig_12345", "test_token");

    expect(health.tokenHealthy).toBe(true);
    expect(health.status).toBe("connected");
    expect(health.missingPermissions).toEqual([]);
    expect(health.daysUntilExpiration).toBeGreaterThanOrEqual(29);
  });
});
