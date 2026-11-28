import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { and, eq, gt, sql } from "drizzle-orm";
import { getDb } from "@/lib/db";
import {
  auditLog,
  user,
  workspace,
  workspaceInvitation,
  workspaceMember,
} from "@/lib/db/schema";
import { countWorkspaceMembers, getSubscription } from "./queries";

const INVITATION_TTL_DAYS = 7;

export class InvitationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InvitationError";
  }
}

export function hashInvitationToken(rawToken: string): string {
  return createHash("sha256").update(rawToken, "utf8").digest("hex");
}

export type CreatedInvitation = {
  id: string;
  rawToken: string;
  expiresAt: Date;
};

/**
 * Only the SHA-256 hash of the invitation token is persisted. The raw token is
 * returned once so the UI can produce a shareable link.
 */
export async function createInvitation(input: {
  workspaceId: string;
  email: string;
  roleKey: string;
  invitedById: string;
}): Promise<CreatedInvitation> {
  const db = getDb();
  const email = input.email.trim().toLowerCase();

  const existingMember = await db
    .select({ id: workspaceMember.id })
    .from(workspaceMember)
    .innerJoin(user, eq(user.id, workspaceMember.userId))
    .where(
      and(
        eq(workspaceMember.workspaceId, input.workspaceId),
        sql`lower(${user.email}) = ${email}`,
      ),
    )
    .limit(1);

  if (existingMember.length > 0) {
    throw new InvitationError("That person is already a member of this workspace.");
  }

  const subscription = await getSubscription(input.workspaceId);
  const seats = subscription?.seats ?? 3;
  const memberCount = await countWorkspaceMembers(input.workspaceId);

  const [pending] = await db
    .select({ value: sql<number>`count(*)::int` })
    .from(workspaceInvitation)
    .where(
      and(
        eq(workspaceInvitation.workspaceId, input.workspaceId),
        eq(workspaceInvitation.status, "pending"),
        gt(workspaceInvitation.expiresAt, new Date()),
      ),
    );

  if (memberCount + (pending?.value ?? 0) >= seats) {
    throw new InvitationError(
      `This workspace has used all ${seats} seats on the ${subscription?.plan ?? "free"} plan. Remove a member or upgrade to invite more people.`,
    );
  }

  const rawToken = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + INVITATION_TTL_DAYS * 24 * 60 * 60 * 1000);

  const [invitation] = await db
    .insert(workspaceInvitation)
    .values({
      workspaceId: input.workspaceId,
      email,
      roleKey: input.roleKey,
      token: hashInvitationToken(rawToken),
      status: "pending",
      invitedById: input.invitedById,
      expiresAt,
    })
    .onConflictDoUpdate({
      target: [workspaceInvitation.workspaceId, workspaceInvitation.email],
      targetWhere: sql`status = 'pending'`,
      set: {
        roleKey: input.roleKey,
        token: hashInvitationToken(rawToken),
        invitedById: input.invitedById,
        expiresAt,
      },
    })
    .returning();

  if (!invitation) throw new InvitationError("Could not create the invitation.");

  await db.insert(auditLog).values({
    workspaceId: input.workspaceId,
    actorId: input.invitedById,
    action: "member.invited",
    targetType: "workspace_invitation",
    targetId: invitation.id,
    metadata: { email, roleKey: input.roleKey },
  });

  return { id: invitation.id, rawToken, expiresAt };
}

export async function revokeInvitation(
  workspaceId: string,
  invitationId: string,
  actorId: string,
) {
  const db = getDb();
  const [revoked] = await db
    .update(workspaceInvitation)
    .set({ status: "revoked" })
    .where(
      and(
        eq(workspaceInvitation.id, invitationId),
        eq(workspaceInvitation.workspaceId, workspaceId),
        eq(workspaceInvitation.status, "pending"),
      ),
    )
    .returning();

  if (revoked) {
    await db.insert(auditLog).values({
      workspaceId,
      actorId,
      action: "member.invitation_revoked",
      targetType: "workspace_invitation",
      targetId: invitationId,
      metadata: { email: revoked.email },
    });
  }

  return revoked ?? null;
}

export type InvitationLookup = {
  id: string;
  email: string;
  roleKey: string;
  status: string;
  expiresAt: Date;
  workspaceId: string;
  workspaceName: string;
  workspaceSlug: string;
};

export async function findInvitationByToken(rawToken: string): Promise<InvitationLookup | null> {
  const db = getDb();
  const [row] = await db
    .select({
      id: workspaceInvitation.id,
      email: workspaceInvitation.email,
      roleKey: workspaceInvitation.roleKey,
      status: workspaceInvitation.status,
      expiresAt: workspaceInvitation.expiresAt,
      workspaceId: workspace.id,
      workspaceName: workspace.name,
      workspaceSlug: workspace.slug,
    })
    .from(workspaceInvitation)
    .innerJoin(workspace, eq(workspace.id, workspaceInvitation.workspaceId))
    .where(eq(workspaceInvitation.token, hashInvitationToken(rawToken)))
    .limit(1);

  return row ?? null;
}

export async function acceptInvitation(rawToken: string, userId: string, userEmail: string) {
  const db = getDb();
  const invitation = await findInvitationByToken(rawToken);

  if (!invitation) throw new InvitationError("This invitation link is not valid.");
  if (invitation.status !== "pending") {
    throw new InvitationError("This invitation has already been used or revoked.");
  }
  if (invitation.expiresAt.getTime() < Date.now()) {
    throw new InvitationError("This invitation has expired. Ask an admin to send a new one.");
  }
  if (invitation.email.toLowerCase() !== userEmail.toLowerCase()) {
    throw new InvitationError(
      `This invitation was sent to ${invitation.email}. Sign in with that address to accept it.`,
    );
  }

  await db.transaction(async (tx) => {
    await tx
      .insert(workspaceMember)
      .values({
        workspaceId: invitation.workspaceId,
        userId,
        roleKey: invitation.roleKey,
      })
      .onConflictDoNothing({
        target: [workspaceMember.workspaceId, workspaceMember.userId],
      });

    await tx
      .update(workspaceInvitation)
      .set({ status: "accepted", acceptedAt: new Date() })
      .where(eq(workspaceInvitation.id, invitation.id));

    await tx.insert(auditLog).values({
      workspaceId: invitation.workspaceId,
      actorId: userId,
      action: "member.joined",
      targetType: "workspace_invitation",
      targetId: invitation.id,
      metadata: { email: userEmail, roleKey: invitation.roleKey },
    });
  });

  return { workspaceId: invitation.workspaceId, workspaceSlug: invitation.workspaceSlug };
}
