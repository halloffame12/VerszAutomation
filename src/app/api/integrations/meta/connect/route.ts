import { NextRequest, NextResponse } from "next/server";
import { appUrl } from "@/config/env";
import { requireWorkspace } from "@/server/workspaces/context";
import { can } from "@/server/permissions";
import { checkRateLimit } from "@/lib/security/rate-limit";
import {
  generateOAuthState,
  IntegrationRegistry,
  type SupportedPlatform,
} from "@/modules/integrations";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const context = await requireWorkspace();

    if (!can(context.roleKey, "integrations:connect")) {
      return NextResponse.redirect(
        new URL("/app/connections?error=forbidden", request.url),
      );
    }

    const rateLimit = checkRateLimit(`oauth:init:${context.user.id}`, {
      limit: 10,
      windowMs: 60 * 1000,
    });

    if (!rateLimit.ok) {
      return NextResponse.redirect(
        new URL("/app/connections?error=rate_limited", request.url),
      );
    }

    const platform = (request.nextUrl.searchParams.get("platform") || "facebook") as SupportedPlatform;
    const adapter = IntegrationRegistry.get(platform);

    if (!adapter) {
      return NextResponse.redirect(
        new URL(`/app/connections?error=unsupported_platform`, request.url),
      );
    }

    const state = generateOAuthState({
      workspaceId: context.workspace.id,
      actorId: context.user.id,
      platform,
    });

    const redirectUri = `${appUrl()}/api/integrations/meta/callback`;
    const authUrl = await adapter.getAuthorizationUrl(state, redirectUri);

    const response = NextResponse.redirect(authUrl);

    // Save state in HTTP-only cookie for CSRF verification
    response.cookies.set("versz_oauth_state", state, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 10 * 60, // 10 minutes
      path: "/",
    });

    return response;
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "oauth_failed";
    return NextResponse.redirect(
      new URL(`/app/connections?error=${encodeURIComponent(message)}`, request.url),
    );
  }
}
