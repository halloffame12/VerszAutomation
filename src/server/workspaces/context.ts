import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { getSession, type AuthSession, type AuthUser } from "@/server/auth/session";
import {
  listWorkspacesForUser,
  type WorkspaceSummary,
} from "@/modules/workspaces/queries";
import { isRoleKey, type RoleKey } from "@/server/permissions";

export const ACTIVE_WORKSPACE_COOKIE = "versz.workspace";

export type WorkspaceContext = {
  session: AuthSession;
  user: AuthUser;
  workspace: WorkspaceSummary;
  workspaces: WorkspaceSummary[];
  roleKey: RoleKey;
};

export type SessionContext = {
  session: AuthSession;
  user: AuthUser;
  workspaces: WorkspaceSummary[];
  workspace: WorkspaceSummary | null;
  roleKey: RoleKey | null;
};

/**
 * Resolves the current session and active workspace. The cookie only selects a
 * workspace the user already belongs to — it is never trusted as an
 * authorization claim.
 */
export const getWorkspaceContext = cache(async (): Promise<SessionContext | null> => {
  const session = await getSession();
  if (!session) return null;

  const workspaces = await listWorkspacesForUser(session.user.id);
  if (workspaces.length === 0) {
    return {
      session,
      user: session.user,
      workspaces,
      workspace: null,
      roleKey: null,
    };
  }

  const cookieStore = await cookies();
  const preferredId = cookieStore.get(ACTIVE_WORKSPACE_COOKIE)?.value;
  const workspace = workspaces.find((item) => item.id === preferredId) ?? workspaces[0]!;

  return {
    session,
    user: session.user,
    workspaces,
    workspace,
    roleKey: isRoleKey(workspace.roleKey) ? workspace.roleKey : "viewer",
  };
});

/** Requires a signed-in user; redirects to sign in otherwise. */
export async function requireSession(): Promise<SessionContext> {
  const context = await getWorkspaceContext();
  if (!context) redirect("/login");
  return context;
}

/** Requires a signed-in user with at least one workspace. */
export async function requireWorkspace(): Promise<WorkspaceContext> {
  const context = await requireSession();
  if (!context.workspace) redirect("/onboarding");
  return {
    session: context.session,
    user: context.user,
    workspaces: context.workspaces,
    workspace: context.workspace,
    roleKey: context.roleKey ?? "viewer",
  };
}

export async function setActiveWorkspaceCookie(workspaceId: string) {
  const cookieStore = await cookies();
  cookieStore.set(ACTIVE_WORKSPACE_COOKIE, workspaceId, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
}

export async function clearActiveWorkspaceCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(ACTIVE_WORKSPACE_COOKIE);
}
