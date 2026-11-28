import "server-only";
import { MetaGraphClient } from "../meta/client/graph-client";
import type { DiscoveredAccount, TokenInfo } from "../core/interfaces";

type PageWithInstagram = {
  id: string;
  name: string;
  access_token: string;
  instagram_business_account?: {
    id: string;
    username?: string;
    name?: string;
    profile_picture_url?: string;
  };
};

type AccountsResponse = {
  data: PageWithInstagram[];
};

export class InstagramAccountDiscovery {
  static async discover(
    client: MetaGraphClient,
    userToken: TokenInfo,
    grantedScopes: string[] = [],
  ): Promise<DiscoveredAccount[]> {
    // 1. Fetch user's managed Facebook Pages with their linked Instagram Business Account
    const response = await client.request<AccountsResponse>("/me/accounts", {
      params: {
        fields: "id,name,access_token,instagram_business_account{id,username,name,profile_picture_url}",
      },
      accessToken: userToken.accessToken,
    });

    const discovered: DiscoveredAccount[] = [];

    for (const page of response.data || []) {
      const ig = page.instagram_business_account;
      if (!ig) continue;

      // 2. Fetch full Instagram professional account profile details
      let details: {
        username?: string;
        name?: string;
        profile_picture_url?: string;
        followers_count?: number;
        media_count?: number;
      } = {};

      try {
        details = await client.request<{
          username?: string;
          name?: string;
          profile_picture_url?: string;
          followers_count?: number;
          media_count?: number;
        }>(`/${ig.id}`, {
          params: {
            fields: "id,username,name,profile_picture_url,followers_count,media_count",
          },
          accessToken: page.access_token || userToken.accessToken,
        });
      } catch {
        // Fallback to initial nested ig object
        details = {
          username: ig.username,
          name: ig.name,
          profile_picture_url: ig.profile_picture_url,
        };
      }

      discovered.push({
        platform: "instagram",
        externalId: ig.id,
        displayName: details.name || details.username || page.name,
        username: details.username || null,
        avatarUrl: details.profile_picture_url || null,
        accountType: "Instagram Professional",
        // Using the Page access token allows Graph API calls to act directly on behalf of the IG account
        tokenInfo: {
          accessToken: page.access_token || userToken.accessToken,
          expiresAt: userToken.expiresAt,
          isLongLived: userToken.isLongLived,
        },
        scopes: grantedScopes,
        metadata: {
          linkedPageId: page.id,
          linkedPageName: page.name,
          followersCount: details.followers_count ?? null,
          mediaCount: details.media_count ?? null,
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
