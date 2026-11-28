import "server-only";
import { and, asc, desc, eq, gt, isNull, sql } from "drizzle-orm";
import { getDb } from "@/lib/db";
import {
  auditLog,
  subscription,
  user,
  workspace,
  workspaceInvitation,
  workspaceMember,
  workspaceRole,
} from "@/lib/db/schema";
import { isRoleKey, type RoleKey } from "@/server/permissions";

export type WorkspaceSummary = {
  id: string;
  name: string;
  slug: string;
  description: string;
  timezone: string;
  plan: string;
  roleKey: RoleKey;
  createdAt: Date;
};

function normalizeRole(roleKey: string): RoleKey {
  return isRoleKey(roleKey) ? roleKey : "viewer";
}

const workspaceColumns = {
  id: workspace.id,
  name: workspace.name,
  slug: workspace.slug,
  description: workspace.description,
  timezone: workspace.timezone,
  plan: workspace.plan,
  roleKey: workspaceMember.roleKey,
  createdAt: workspace.createdAt,
};

export async function listWorkspacesForUser(userId: string): Promise<WorkspaceSummary[]> {
  const db = getDb();
  const rows = await db
    .select(workspaceColumns)
    .from(workspaceMember)
    .innerJoin(workspace, eq(workspace.id, workspaceMember.workspaceId))
    .where(
      and(
        eq(workspaceMember.userId, userId),
        eq(workspaceMember.status, "active"),
        isNull(workspace.deletedAt),
      ),
    )
    .orderBy(asc(workspace.createdAt));

  return rows.map((row) => ({ ...row, roleKey: normalizeRole(row.roleKey) }));
}

export async function getWorkspaceById(
  workspaceId: string,
  userId: string,
): Promise<WorkspaceSummary | null> {
  const db = getDb();
  const [row] = await db
    .select(workspaceColumns)
    .from(workspaceMember)
    .innerJoin(workspace, eq(workspace.id, workspaceMember.workspaceId))
    .where(
      and(
        eq(workspace.id, workspaceId),
        eq(workspaceMember.userId, userId),
        eq(workspaceMember.status, "active"),
        isNull(workspace.deletedAt),
      ),
    )
    .limit(1);

  return row ? { ...row, roleKey: normalizeRole(row.roleKey) } : null;
}

export async function workspaceSlugExists(slug: string): Promise<boolean> {
  const db = getDb();
  const [row] = await db
    .select({ id: workspace.id })
    .from(workspace)
    .where(eq(workspace.slug, slug))
    .limit(1);
  return Boolean(row);
}

export type WorkspaceMemberRow = {
  id: string;
  userId: string;
  roleKey: string;
  status: string;
  joinedAt: Date;
  name: string;
  email: string;
  image: string | null;
};

export async function listWorkspaceMembers(workspaceId: string): Promise<WorkspaceMemberRow[]> {
  const db = getDb();
  return db
    .select({
      id: workspaceMember.id,
      userId: workspaceMember.userId,
      roleKey: workspaceMember.roleKey,
      status: workspaceMember.status,
      joinedAt: workspaceMember.joinedAt,
      name: user.name,
      email: user.email,
      image: user.image,
    })
    .from(workspaceMember)
    .innerJoin(user, eq(user.id, workspaceMember.userId))
    .where(eq(workspaceMember.workspaceId, workspaceId))
    .orderBy(desc(workspaceMember.createdAt));
}

export async function countWorkspaceMembers(workspaceId: string): Promise<number> {
  const db = getDb();
  const [row] = await db
    .select({ value: sql<number>`count(*)::int` })
    .from(workspaceMember)
    .where(and(eq(workspaceMember.workspaceId, workspaceId), eq(workspaceMember.status, "active")));
  return row?.value ?? 0;
}

export type InvitationRow = {
  id: string;
  email: string;
  roleKey: string;
  status: string;
  expiresAt: Date;
  createdAt: Date;
  invitedByName: string | null;
};

export async function listPendingInvitations(workspaceId: string): Promise<InvitationRow[]> {
  const db = getDb();
  return db
    .select({
      id: workspaceInvitation.id,
      email: workspaceInvitation.email,
      roleKey: workspaceInvitation.roleKey,
      status: workspaceInvitation.status,
      expiresAt: workspaceInvitation.expiresAt,
      createdAt: workspaceInvitation.createdAt,
      invitedByName: user.name,
    })
    .from(workspaceInvitation)
    .leftJoin(user, eq(user.id, workspaceInvitation.invitedById))
    .where(
      and(
        eq(workspaceInvitation.workspaceId, workspaceId),
        eq(workspaceInvitation.status, "pending"),
        gt(workspaceInvitation.expiresAt, new Date()),
      ),
    )
    .orderBy(desc(workspaceInvitation.createdAt));
}

export type RoleCatalogRow = {
  key: string;
  name: string;
  description: string;
  rank: number;
};

/** Display metadata for roles. Capabilities remain code-owned. */
export async function listRoleCatalog(): Promise<RoleCatalogRow[]> {
  const db = getDb();
  return db
    .select({
      key: workspaceRole.key,
      name: workspaceRole.name,
      description: workspaceRole.description,
      rank: workspaceRole.rank,
    })
    .from(workspaceRole)
    .orderBy(desc(workspaceRole.rank));
}

export async function getSubscription(workspaceId: string) {
  const db = getDb();
  const [row] = await db
    .select()
    .from(subscription)
    .where(eq(subscription.workspaceId, workspaceId))
    .limit(1);
  return row ?? null;
}

export type AuditLogRow = {
  id: string;
  action: string;
  targetType: string | null;
  targetId: string | null;
  createdAt: Date;
  actorName: string | null;
  actorEmail: string | null;
};

export async function listRecentAuditLogs(
  workspaceId: string,
  limit = 8,
): Promise<AuditLogRow[]> {
  const db = getDb();
  return db
    .select({
      id: auditLog.id,
      action: auditLog.action,
      targetType: auditLog.targetType,
      targetId: auditLog.targetId,
      createdAt: auditLog.createdAt,
      actorName: user.name,
      actorEmail: user.email,
    })
    .from(auditLog)
    .leftJoin(user, eq(user.id, auditLog.actorId))
    .where(eq(auditLog.workspaceId, workspaceId))
    .orderBy(desc(auditLog.createdAt))
    .limit(limit);
}
