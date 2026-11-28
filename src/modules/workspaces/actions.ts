"use server";

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { workspaceMember } from "@/lib/db/schema";
import { checkRateLimit, rateLimitMessage } from "@/lib/security/rate-limit";
import { actionSuccess, type ActionResult } from "@/lib/validation/errors";
import { appUrl } from "@/config/env";
import {
  acceptInvitation,
  createInvitation,
  revokeInvitation,
} from "@/modules/workspaces/invitations";
import {
  assertOwnerRemains,
  createWorkspaceForUser,
  removeWorkspaceMember,
  setMemberRole,
  softDeleteWorkspace,
  updateWorkspaceDetails,
} from "@/modules/workspaces/service";
import {
  createWorkspaceSchema,
  inviteMemberSchema,
  removeMemberSchema,
  switchWorkspaceSchema,
  updateMemberRoleSchema,
  updateWorkspaceSchema,
} from "@/modules/workspaces/validation";
import { requireSession, setActiveWorkspaceCookie } from "@/server/workspaces/context";
import { authorize, requestFingerprint } from "@/server/workspaces/guard";
import { canManageMember, isRoleKey } from "@/server/permissions";
import { handleActionError } from "@/server/actions/handle-error";

export async function createWorkspaceAction(input: unknown): Promise<
  ActionResult<{ workspaceId: string; slug: string }>
> {
  try {
    const context = await requireSession();
    const fingerprint = await requestFingerprint();

    const limit = checkRateLimit(`workspace:create:${context.user.id}`, {
      limit: 5,
      windowMs: 60 * 60 * 1000,
    });
    if (!limit.ok) return { ok: false, error: rateLimitMessage(limit) };

    const values = createWorkspaceSchema.parse(input);
    const created = await createWorkspaceForUser(context.user.id, values, fingerprint);

    await setActiveWorkspaceCookie(created.id);
    revalidatePath("/app", "layout");

    return actionSuccess({ workspaceId: created.id, slug: created.slug }, "Workspace created.");
  } catch (error) {
    return handleActionError(error, "workspace.create");
  }
}

export async function switchWorkspaceAction(input: unknown): Promise<ActionResult> {
  try {
    const context = await requireSession();
    const { workspaceId } = switchWorkspaceSchema.parse(input);

    const membership = context.workspaces.find((workspace) => workspace.id === workspaceId);
    if (!membership) {
      return { ok: false, error: "You are not a member of that workspace." };
    }

    await setActiveWorkspaceCookie(workspaceId);
    revalidatePath("/app", "layout");
    return actionSuccess(undefined, "Workspace switched.");
  } catch (error) {
    return handleActionError(error, "workspace.switch");
  }
}

export async function updateWorkspaceAction(input: unknown): Promise<ActionResult> {
  try {
    const context = await authorize("workspace:update");
    const values = updateWorkspaceSchema.parse(input);

    await updateWorkspaceDetails(context.workspace.id, context.user.id, values);
    revalidatePath("/app", "layout");
    revalidatePath("/app/settings");
    return actionSuccess(undefined, "Workspace settings saved.");
  } catch (error) {
    return handleActionError(error, "workspace.update");
  }
}

export async function deleteWorkspaceAction(input: unknown): Promise<ActionResult> {
  try {
    const context = await authorize("workspace:delete");
    const { workspaceId } = switchWorkspaceSchema.parse(input);

    if (workspaceId !== context.workspace.id) {
      return { ok: false, error: "That workspace does not match the active workspace." };
    }
    if (context.roleKey !== "owner") {
      return { ok: false, error: "Only the workspace owner can delete it." };
    }

    await softDeleteWorkspace(workspaceId, context.user.id);
    revalidatePath("/app", "layout");
    return actionSuccess(undefined, "Workspace deleted.");
  } catch (error) {
    return handleActionError(error, "workspace.delete");
  }
}

export async function inviteMemberAction(
  input: unknown,
): Promise<ActionResult<{ inviteUrl: string }>> {
  try {
    const context = await authorize("members:invite");
    const values = inviteMemberSchema.parse(input);

    const limit = checkRateLimit(`invite:${context.workspace.id}:${context.user.id}`, {
      limit: 20,
      windowMs: 60 * 60 * 1000,
    });
    if (!limit.ok) return { ok: false, error: rateLimitMessage(limit) };

    if (!isRoleKey(values.roleKey)) {
      return { ok: false, error: "Choose a valid role." };
    }

    const invitation = await createInvitation({
      workspaceId: context.workspace.id,
      email: values.email,
      roleKey: values.roleKey,
      invitedById: context.user.id,
    });

    revalidatePath("/app/team");
    return actionSuccess(
      { inviteUrl: `${appUrl()}/invite/${invitation.rawToken}` },
      `Invitation created for ${values.email}.`,
    );
  } catch (error) {
    return handleActionError(error, "member.invite");
  }
}

export async function revokeInvitationAction(input: unknown): Promise<ActionResult> {
  try {
    const context = await authorize("members:invite");
    const { memberId } = removeMemberSchema.parse(input);

    await revokeInvitation(context.workspace.id, memberId, context.user.id);
    revalidatePath("/app/team");
    return actionSuccess(undefined, "Invitation revoked.");
  } catch (error) {
    return handleActionError(error, "member.revoke");
  }
}

export async function updateMemberRoleAction(input: unknown): Promise<ActionResult> {
  try {
    const context = await authorize("members:update");
    const { memberId, roleKey } = updateMemberRoleSchema.parse(input);

    const db = getDb();
    const [target] = await db
      .select({
        userId: workspaceMember.userId,
        roleKey: workspaceMember.roleKey,
      })
      .from(workspaceMember)
      .where(
        and(
          eq(workspaceMember.id, memberId),
          eq(workspaceMember.workspaceId, context.workspace.id),
        ),
      )
      .limit(1);

    if (!target) return { ok: false, error: "Member not found in this workspace." };

    if (!canManageMember(context.roleKey, context.user.id, target.roleKey, target.userId)) {
      return { ok: false, error: "You cannot change that member's role." };
    }

    if (roleKey === "owner" && context.roleKey !== "owner") {
      return { ok: false, error: "Only an owner can grant ownership." };
    }

    if (target.roleKey === "owner" && roleKey !== "owner") {
      const ownerRemains = await assertOwnerRemains(context.workspace.id, memberId);
      if (!ownerRemains) {
        return { ok: false, error: "A workspace must keep at least one owner." };
      }
    }

    await setMemberRole(context.workspace.id, memberId, roleKey, context.user.id);
    revalidatePath("/app/team");
    return actionSuccess(undefined, "Role updated.");
  } catch (error) {
    return handleActionError(error, "member.role");
  }
}

export async function removeMemberAction(input: unknown): Promise<ActionResult> {
  try {
    const context = await authorize("members:remove");
    const { memberId } = removeMemberSchema.parse(input);

    const db = getDb();
    const [target] = await db
      .select({ userId: workspaceMember.userId, roleKey: workspaceMember.roleKey })
      .from(workspaceMember)
      .where(
        and(
          eq(workspaceMember.id, memberId),
          eq(workspaceMember.workspaceId, context.workspace.id),
        ),
      )
      .limit(1);

    if (!target) return { ok: false, error: "Member not found in this workspace." };
    if (target.userId === context.user.id) {
      return { ok: false, error: "You cannot remove yourself from the workspace." };
    }
    if (!canManageMember(context.roleKey, context.user.id, target.roleKey, target.userId)) {
      return { ok: false, error: "You cannot remove that member." };
    }
    if (target.roleKey === "owner") {
      const ownerRemains = await assertOwnerRemains(context.workspace.id, memberId);
      if (!ownerRemains) {
        return { ok: false, error: "A workspace must keep at least one owner." };
      }
    }

    await removeWorkspaceMember(context.workspace.id, memberId, context.user.id);
    revalidatePath("/app/team");
    return actionSuccess(undefined, "Member removed.");
  } catch (error) {
    return handleActionError(error, "member.remove");
  }
}

export async function acceptInvitationAction(
  rawToken: string,
): Promise<ActionResult<{ workspaceSlug: string }>> {
  try {
    const context = await requireSession();
    const limit = checkRateLimit(`invite:accept:${context.user.id}`, {
      limit: 10,
      windowMs: 60 * 60 * 1000,
    });
    if (!limit.ok) return { ok: false, error: rateLimitMessage(limit) };

    const result = await acceptInvitation(rawToken, context.user.id, context.user.email);
    await setActiveWorkspaceCookie(result.workspaceId);
    revalidatePath("/app", "layout");

    return actionSuccess(
      { workspaceSlug: result.workspaceSlug },
      "You have joined the workspace.",
    );
  } catch (error) {
    return handleActionError(error, "invitation.accept");
  }
}
