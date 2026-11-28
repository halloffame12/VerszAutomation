import "server-only";
import { MetaGraphClient } from "../meta/client/graph-client";
import type { DiscoveredAccount, TokenInfo } from "../core/interfaces";

type FacebookPageItem = {
  id: string;
  name: string;
  category?: string;
  access_token: string;
  tasks?: string[];
  perms?: string[];
  picture?: {
    data?: {
      url?: string;
    };
  };
};

type AccountsResponse = {
  data: FacebookPageItem[];
};

export class FacebookPageDiscovery {
  static async discover(
    client: MetaGraphClient,
    userToken: TokenInfo,
    grantedScopes: string[] = [],
  ): Promise<DiscoveredAccount[]> {
    const response = await client.request<AccountsResponse>("/me/accounts", {
      params: {
        fields: "id,name,category,access_token,tasks,perms,picture{url}",
      },
      accessToken: userToken.accessToken,
    });

    const discovered: DiscoveredAccount[] = [];

    for (const page of response.data || []) {
      if (!page.id || !page.access_token) continue;

      discovered.push({
        platform: "facebook",
        externalId: page.id,
        displayName: page.name,
        username: null,
        avatarUrl: page.picture?.data?.url || null,
        accountType: `Facebook Page (${page.category || "Business"})`,
        // Store Page-level access token! Not the personal user token!
        tokenInfo: {
          accessToken: page.access_token,
          expiresAt: null, // Page tokens obtained from 60-day user tokens do not expire unless revoked
          isLongLived: true,
        },
        scopes: grantedScopes,
        metadata: {
          category: page.category,
          tasks: page.tasks || [],
          perms: page.perms || [],
        },
        permissions: grantedScopes.map((scope) => ({
          permission: scope,
          granted: true,
        })),
      });
    }

    return discovered;
  }
}
