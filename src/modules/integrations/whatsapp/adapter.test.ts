import { describe, it, expect, vi } from "vitest";
import { evaluateWhatsAppPermissions, WHATSAPP_SCOPES } from "./permissions";
import { WhatsAppBusinessAccountDiscovery } from "./business-accounts";

describe("WhatsApp Business Adapter & WABA Management", () => {
  it("evaluates WhatsApp business messaging permissions", () => {
    const full = evaluateWhatsAppPermissions([...WHATSAPP_SCOPES]);
    expect(full.allGranted).toBe(true);

    const missing = evaluateWhatsAppPermissions(["whatsapp_business_messaging"]);
    expect(missing.allGranted).toBe(false);
    expect(missing.missingPermissions).toContain("whatsapp_business_management");
  });

  it("discovers WABA and associated verified phone numbers", async () => {
    const mockClient = {
      request: vi.fn().mockImplementation((path: string) => {
        if (path === "/me/businesses") {
          return Promise.resolve({
            data: [
              {
                id: "biz_100",
                name: "Acme Global",
                whatsapp_business_accounts: {
                  data: [
                    { id: "waba_200", name: "Acme Support WABA" },
                  ],
                },
              },
            ],
          });
        }
        if (path === "/waba_200/phone_numbers") {
          return Promise.resolve({
            data: [
              {
                id: "phone_300",
                display_phone_number: "+1 555 987 6543",
                verified_name: "Acme Official Support",
                quality_rating: "GREEN",
              },
            ],
          });
        }
        return Promise.reject(new Error("Unknown path"));
      }),
    };

    const userToken = {
      accessToken: "WABA_USER_TOKEN",
      isLongLived: true,
    };

    const discovered = await WhatsAppBusinessAccountDiscovery.discover(
      mockClient as unknown as import("../meta/client/graph-client").MetaGraphClient,
      userToken,
      [...WHATSAPP_SCOPES],
    );

    expect(discovered.length).toBe(1);
    expect(discovered[0]!.externalId).toBe("phone_300");
    expect(discovered[0]!.displayName).toBe("Acme Official Support");
    expect(discovered[0]!.username).toBe("+1 555 987 6543");
    expect(discovered[0]!.platform).toBe("whatsapp");
  });
});
