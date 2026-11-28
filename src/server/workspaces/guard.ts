import "server-only";
import { headers } from "next/headers";
import { assertCan, type Capability } from "@/server/permissions";
import { requireWorkspace, type WorkspaceContext } from "./context";

/**
 * The single authorization gate for server actions and server components that
 * mutate workspace data.
 */
export async function authorize(capability: Capability): Promise<WorkspaceContext> {
  const context = await requireWorkspace();
  assertCan(context.roleKey, capability);
  return context;
}

export async function requestFingerprint() {
  const requestHeaders = await headers();
  return {
    ipAddress:
      requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() ??
      requestHeaders.get("x-real-ip") ??
      null,
    userAgent: requestHeaders.get("user-agent")?.slice(0, 512) ?? null,
  };
}
