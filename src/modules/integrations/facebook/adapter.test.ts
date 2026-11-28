import { describe, it, expect, vi } from "vitest";
import { evaluateFacebookPermissions, FACEBOOK_SCOPES } from "./permissions";
import { FacebookPageDiscovery } from "./pages";

describe("Facebook Adapter & Page Management", () => {
  it("identifies granted and missing Facebook permissions", () => {
    const full = evaluateFacebookPermissions([...FACEBOOK_SCOPES]);
    expect(full.allGranted).toBe(true);
    expect(full.missingPermissions.length).toBe(0);

    const partial = evaluateFacebookPermissions(["pages_show_list"]);
    expect(partial.allGranted).toBe(false);
    expect(partial.missingPermissions).toContain("pages_manage_posts");
    expect(partial.missingPermissions).toContain("pages_messaging");
  });

  it("discovers pages and separates Page access tokens from personal user credentials", async () => {
    const mockClient = {
      request: vi.fn().mockResolvedValue({
        data: [
          {
            id: "page_98765",
            name: "Acme Retail",
            category: "Retail Company",
            access_token: "PAGE_SPECIFIC_ACCESS_TOKEN_XYZ",
            tasks: ["MANAGE", "CREATE_CONTENT"],
            picture: { data: { url: "https://example.com/logo.jpg" } },
          },
        ],
      }),
    };

    const userToken = {
      accessToken: "PERSONAL_USER_ACCESS_TOKEN",
      expiresAt: new Date(Date.now() + 86400000 * 60),
      isLongLived: true,
    };

    const accounts = await FacebookPageDiscovery.discover(
      mockClient as unknown as import("../meta/client/graph-client").MetaGraphClient,
      userToken,
      [...FACEBOOK_SCOPES],
    );

    expect(accounts.length).toBe(1);
    expect(accounts[0]!.externalId).toBe("page_98765");
    expect(accounts[0]!.displayName).toBe("Acme Retail");
    // Crucial requirement: Page token is distinct from user token!
    expect(accounts[0]!.tokenInfo.accessToken).toBe("PAGE_SPECIFIC_ACCESS_TOKEN_XYZ");
    expect(accounts[0]!.platform).toBe("facebook");
  });
});
