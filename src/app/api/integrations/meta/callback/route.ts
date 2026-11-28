import { NextRequest, NextResponse } from "next/server";
import { appUrl } from "@/config/env";
import { requireWorkspace } from "@/server/workspaces/context";
import {
  ConnectionService,
  IntegrationRegistry,
  MetaGraphClient,
  validateOAuthState,
} from "@/modules/integrations";
import { checkRateLimit } from "@/lib/security/rate-limit";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const errorParam = searchParams.get("error");
  const errorReason = searchParams.get("error_description") || errorParam;

  if (errorParam) {
    return NextResponse.redirect(
      new URL(
        `/app/connections?error=${encodeURIComponent(errorReason || "Meta authorization cancelled.")}`,
        request.url,
      ),
    );
  }

  if (!code || !state) {
    return NextResponse.redirect(
      new URL("/app/connections?error=missing_code_or_state", request.url),
    );
  }

  try {
    const context = await requireWorkspace();

    const rateLimit = checkRateLimit(`oauth:callback:${context.user.id}`, {
      limit: 15,
      windowMs: 60 * 1000,
    });

    if (!rateLimit.ok) {
      return NextResponse.redirect(
        new URL("/app/connections?error=rate_limited", request.url),
      );
    }

    // 1. Validate signed OAuth state & workspace ownership
    const stateCookie = request.cookies.get("versz_oauth_state")?.value;
    if (stateCookie && stateCookie !== state) {
      return NextResponse.redirect(
        new URL("/app/connections?error=csrf_state_mismatch", request.url),
      );
    }

    const statePayload = validateOAuthState(state, context.workspace.id);

    // 2. Obtain platform adapter
    const adapter = IntegrationRegistry.get(statePayload.platform);
    if (!adapter) {
      return NextResponse.redirect(
        new URL("/app/connections?error=unsupported_platform", request.url),
      );
    }

    // 3. Exchange code for access tokens
    const client = new MetaGraphClient();
    const redirectUri = `${appUrl()}/api/integrations/meta/callback`;
    const shortLived = await client.exchangeCodeForToken(code, redirectUri);
    const longLived = await client.getLongLivedUserToken(shortLived.accessToken);

    // 4. Discover accounts on this platform
    const discovered = await adapter.discoverAccounts(longLived);

    if (discovered.length === 0) {
      return NextResponse.redirect(
        new URL(
          `/app/connections?warning=${encodeURIComponent(
            `No eligible ${adapter.name} accounts found. Ensure your Meta user has the required Page or business permissions.`,
          )}`,
          request.url,
        ),
      );
    }

    // 5. Connect discovered accounts
    for (const account of discovered) {
      await ConnectionService.connectAccount({
        workspaceId: context.workspace.id,
        actorId: context.user.id,
        account,
      });
    }

    const res = NextResponse.redirect(
      new URL(
        `/app/connections?success=true&platform=${statePayload.platform}&count=${discovered.length}`,
        request.url,
      ),
    );

    // Clear state cookie
    res.cookies.delete("versz_oauth_state");
    return res;
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to complete account connection.";
    return NextResponse.redirect(
      new URL(
        `/app/connections?error=${encodeURIComponent(message)}`,
        request.url,
      ),
    );
  }
}
