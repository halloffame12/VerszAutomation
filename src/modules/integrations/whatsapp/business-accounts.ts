import "server-only";
import { MetaGraphClient } from "../meta/client/graph-client";
import type { DiscoveredAccount, TokenInfo } from "../core/interfaces";
import { WhatsAppPhoneNumberService, type WhatsAppPhoneNumber } from "./phone-numbers";

type WabaItem = {
  id: string;
  name: string;
  currency?: string;
  timezone_id?: string;
  message_template_namespace?: string;
};

type BusinessItem = {
  id: string;
  name: string;
  whatsapp_business_accounts?: {
    data: WabaItem[];
  };
};

export class WhatsAppBusinessAccountDiscovery {
  static async discover(
    client: MetaGraphClient,
    userToken: TokenInfo,
    grantedScopes: string[] = [],
  ): Promise<DiscoveredAccount[]> {
    // 1. Fetch businesses associated with the user
    const response = await client.request<{ data: BusinessItem[] }>("/me/businesses", {
      params: {
        fields: "id,name,whatsapp_business_accounts{id,name,currency,timezone_id,message_template_namespace}",
      },
      accessToken: userToken.accessToken,
    });

    const discovered: DiscoveredAccount[] = [];

    for (const biz of response.data || []) {
      const wabas = biz.whatsapp_business_accounts?.data || [];

      for (const waba of wabas) {
        // Fetch phone numbers registered under this WABA
        let phoneNumbers: WhatsAppPhoneNumber[] = [];
        try {
          phoneNumbers = await WhatsAppPhoneNumberService.listPhoneNumbers(
            client,
            waba.id,
            userToken.accessToken,
          );
        } catch {
          // Continue if phone number retrieval fails
        }

        if (phoneNumbers.length === 0) {
          // If no phone numbers yet, register WABA container
          discovered.push({
            platform: "whatsapp",
            externalId: waba.id,
            displayName: `${biz.name} — ${waba.name}`,
            username: null,
            avatarUrl: null,
            accountType: "WhatsApp Business Account (WABA)",
            tokenInfo: userToken,
            scopes: grantedScopes,
            metadata: {
              businessId: biz.id,
              businessName: biz.name,
              wabaId: waba.id,
              onboardingType: "embedded_signup",
              phoneNumbers: [],
            },
            permissions: grantedScopes.map((scope) => ({
              permission: scope,
              granted: true,
            })),
          });
        } else {
          // Register each verified phone number as an active WhatsApp integration
          for (const phone of phoneNumbers) {
            discovered.push({
              platform: "whatsapp",
              externalId: phone.id,
              displayName: phone.verified_name || phone.display_phone_number || waba.name,
              username: phone.display_phone_number,
              avatarUrl: null,
              accountType: `WhatsApp Number (${phone.quality_rating || "Standard"})`,
              tokenInfo: userToken,
              scopes: grantedScopes,
              metadata: {
                phoneNumberId: phone.id,
                displayPhoneNumber: phone.display_phone_number,
                verifiedName: phone.verified_name,
                qualityRating: phone.quality_rating,
                businessId: biz.id,
                businessName: biz.name,
                wabaId: waba.id,
                onboardingType: "embedded_signup",
              },
              permissions: grantedScopes.map((scope) => ({
                permission: scope,
                granted: true,
              })),
            });
          }
        }
      }
    }

    return discovered;
  }
}
