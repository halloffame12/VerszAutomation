import "server-only";
import { and, eq, isNull, ne } from "drizzle-orm";
import { getDb } from "@/lib/db";
import {
  auditLog,
  subscription,
  workspace,
  workspaceMember,
} from "@/lib/db/schema";
import { ForbiddenError, can, roleDefinition, type Capability } from "@/server/permissions";
import { createWorkspaceSchema, slugCandidate, type CreateWorkspaceInput } from "./validation";
import { workspaceSlugExists } from "./queries";

export class WorkspaceLimitError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "WorkspaceLimitError";
  }
}

export const FREE_WORKSPACE_LIMIT = 3;

/**
 * Creates a workspace, its owner membership and the free subscription row in a
 * single transaction. Slug collisions are retried against the unique index so
 * two concurrent signups cannot claim the same slug.
 */
export async function createWorkspaceForUser(
  userId: string,
  input: CreateWorkspaceInput,
  context?: { ipAddress?: string | null; userAgent?: string | null },
) {
  const parsed = createWorkspaceSchema.parse(input);
  const db = getDb();

  const owned = await db
    .select({ id: workspace.id })
    .from(workspaceMember)
    .innerJoin(workspace, eq(workspace.id, workspaceMember.workspaceId))
    .where(
      and(
        eq(workspaceMember.userId, userId),
        eq(workspaceMember.roleKey, "owner"),
        eq(workspaceMember.status, "active"),
        isNull(workspace.deletedAt),
      ),
    );

  if (owned.length >= FREE_WORKSPACE_LIMIT) {
    throw new WorkspaceLimitError(
      `Your account can own up to ${FREE_WORKSPACE_LIMIT} workspaces on the current plan.`,
    );
  }

  const base = parsed.slug ?? slugCandidate(parsed.name);

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const candidate = attempt === 0 ? base : `${base}-${attempt + 1}`;

    if (await workspaceSlugExists(candidate)) {
      continue;
    }

    try {
      return await db.transaction(async (tx) => {
        const [created] = await tx
          .insert(workspace)
          .values({
            name: parsed.name,
            slug: candidate,
            timezone: parsed.timezone,
            ownerId: userId,
          })
          .returning();

        if (!created) throw new Error("Workspace insert returned no row.");

        await tx.insert(workspaceMember).values({
          workspaceId: created.id,
          userId,
          roleKey: "owner",
        });

        await tx.insert(subscription).values({
          workspaceId: created.id,
          plan: "free",
          status: "active",
          seats: 3,
        });

        await tx.insert(auditLog).values({
          workspaceId: created.id,
          actorId: userId,
          action: "workspace.created",
          targetType: "workspace",
          targetId: created.id,
          ipAddress: context?.ipAddress ?? null,
          userAgent: context?.userAgent ?? null,
        });

        return created;
      });
    } catch (error) {
      // Unique violation on slug: retry with the next suffix.
      if ((error as { code?: string }).code !== "23505") throw error;
    }
  }

  throw new Error(
    `Could not create a unique workspace address for "${parsed.name}". Try a different name.`,
  );
}

export async function updateWorkspaceDetails(
  workspaceId: string,
  actorId: string,
  values: { name: string; description: string; timezone: string; locale: string },
) {
  const db = getDb();
  const [updated] = await db
    .update(workspace)
    .set({
      name: values.name,
      description: values.description,
      timezone: values.timezone,
      locale: values.locale,
      updatedAt: new Date(),
    })
    .where(eq(workspace.id, workspaceId))
    .returning();

  await db.insert(auditLog).values({
    workspaceId,
    actorId,
    action: "workspace.updated",
    targetType: "workspace",
    targetId: workspaceId,
    metadata: { name: values.name, timezone: values.timezone },
  });

  return updated;
}

export async function softDeleteWorkspace(workspaceId: string, actorId: string) {
  const db = getDb();
  await db.transaction(async (tx) => {
    await tx
      .update(workspace)
      .set({ deletedAt: new Date(), updatedAt: new Date() })
      .where(eq(workspace.id, workspaceId));
    await tx.insert(auditLog).values({
      workspaceId: null,
      actorId,
      action: "workspace.deleted",
      targetType: "workspace",
      targetId: workspaceId,
    });
  });
}

export async function setMemberRole(
  workspaceId: string,
  memberId: string,
  roleKey: string,
  actorId: string,
) {
  const db = getDb();
  const [updated] = await db
    .update(workspaceMember)
    .set({ roleKey, updatedAt: new Date() })
    .where(and(eq(workspaceMember.id, memberId), eq(workspaceMember.workspaceId, workspaceId)))
    .returning();

  if (updated) {
    await db.insert(auditLog).values({
      workspaceId,
      actorId,
      action: "member.role_changed",
      targetType: "workspace_member",
      targetId: memberId,
      metadata: { roleKey },
    });
  }

  return updated ?? null;
}

export async function removeWorkspaceMember(
  workspaceId: string,
  memberId: string,
  actorId: string,
) {
  const db = getDb();
  const [removed] = await db
    .delete(workspaceMember)
    .where(and(eq(workspaceMember.id, memberId), eq(workspaceMember.workspaceId, workspaceId)))
    .returning();

  if (removed) {
    await db.insert(auditLog).values({
      workspaceId,
      actorId,
      action: "member.removed",
      targetType: "workspace_member",
      targetId: memberId,
      metadata: { userId: removed.userId },
    });
  }

  return removed ?? null;
}

export async function assertOwnerRemains(workspaceId: string, excludeMemberId: string) {
  const db = getDb();
  const owners = await db
    .select({ id: workspaceMember.id })
    .from(workspaceMember)
    .where(
      and(
        eq(workspaceMember.workspaceId, workspaceId),
        eq(workspaceMember.roleKey, "owner"),
        eq(workspaceMember.status, "active"),
        ne(workspaceMember.id, excludeMemberId),
      ),
    );
  return owners.length > 0;
}

export function assertCapability(roleKey: string, capability: Capability) {
  if (!can(roleKey, capability)) throw new ForbiddenError(capability);
}

export function describeRole(roleKey: string) {
  return roleDefinition(roleKey);
}
