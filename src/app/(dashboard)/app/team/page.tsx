import type { Metadata } from "next";
import Link from "next/link";
import { Clock3, Mail, ShieldCheck, Users } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Panel, PanelHeader, PanelBody, PanelFooter } from "@/components/ui/panel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { EmptyState } from "@/components/ui/feedback";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@/components/ui/table";
import {
  InviteMemberDialog,
  MemberRowActions,
  RevokeInvitationButton,
} from "@/components/team/team-client";
import { requireWorkspace } from "@/server/workspaces/context";
import {
  assignableRoles,
  can,
  canManageMember,
  roleDefinition,
  ROLE_KEYS,
} from "@/server/permissions";
import {
  countWorkspaceMembers,
  getSubscription,
  listPendingInvitations,
  listWorkspaceMembers,
} from "@/modules/workspaces/queries";
import { formatDate, initials } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Team",
  description: "Workspace members, roles and pending invitations.",
};

export default async function TeamPage({
  searchParams,
}: {
  searchParams: Promise<{ invite?: string | string[] }>;
}) {
  const context = await requireWorkspace();
  const params = await searchParams;

  const [members, invitations, memberCount, subscription] = await Promise.all([
    listWorkspaceMembers(context.workspace.id),
    listPendingInvitations(context.workspace.id),
    countWorkspaceMembers(context.workspace.id),
    getSubscription(context.workspace.id),
  ]);

  const canInvite = can(context.roleKey, "members:invite");
  const roles = assignableRoles(context.roleKey).map((role) => ({
    key: role.key,
    name: role.name,
    description: role.description,
  }));
  // Ownership is transferred through a role change, never through an invite.
  const inviteRoles = roles.filter((role) => role.key !== "owner");

  return (
    <div>
      <PageHeader
        eyebrow="Workspace"
        title="Team"
        description="Who can act in this workspace, with what role, and which invitations are still open."
        actions={
          canInvite ? (
            <InviteMemberDialog roles={inviteRoles} defaultOpen={params.invite === "1"} />
          ) : (
            <Badge tone="outline">Read-only access</Badge>
          )
        }
        meta={
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span className="flex items-center gap-1.5">
              <span className="label-mono">Members</span>
              <span className="font-mono text-2xs text-ink">{memberCount}</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="label-mono">Seats</span>
              <span className="font-mono text-2xs text-ink">
                {memberCount}
                {subscription?.seats ? ` / ${subscription.seats}` : ""}
              </span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="label-mono">Pending invites</span>
              <span className="font-mono text-2xs text-ink">{invitations.length}</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="label-mono">Your role</span>
              <Badge tone="ink">{context.roleKey}</Badge>
            </span>
          </div>
        }
      />

      <div className="grid gap-4 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <Panel>
            <PanelHeader title="Members" meta={`${members.length} on record`} />
            <Table>
              <TableHead>
                <tr>
                  <TableHeaderCell>Person</TableHeaderCell>
                  <TableHeaderCell>Role</TableHeaderCell>
                  <TableHeaderCell>Status</TableHeaderCell>
                  <TableHeaderCell>Joined</TableHeaderCell>
                  <TableHeaderCell className="text-right">Actions</TableHeaderCell>
                </tr>
              </TableHead>
              <TableBody>
                {members.map((member) => {
                  const isSelf = member.userId === context.user.id;
                  const definition = roleDefinition(member.roleKey);
                  const canManage =
                    canManageMember(
                      context.roleKey,
                      context.user.id,
                      member.roleKey,
                      member.userId,
                    ) && !isSelf;
                  const canChangeRole = canManage && can(context.roleKey, "members:update");
                  const canRemove = canManage && can(context.roleKey, "members:remove");

                  return (
                    <TableRow key={member.id}>
                      <TableCell>
                        <div className="flex items-center gap-2.5">
                          <Avatar className="size-7">
                            <AvatarFallback>{initials(member.name)}</AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <p className="flex items-center gap-1.5 text-xs font-medium text-ink">
                              <span className="truncate">{member.name}</span>
                              {isSelf ? (
                                <span className="border border-line px-1 font-mono text-[9px] uppercase tracking-wider text-ink-faint">
                                  You
                                </span>
                              ) : null}
                            </p>
                            <p className="truncate font-mono text-[10px] text-ink-faint">
                              {member.email}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge tone={member.roleKey === "owner" ? "ink" : "outline"}>
                          {definition.name}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge tone={member.status === "active" ? "success" : "warning"}>
                          {member.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-mono text-[10px] text-ink-soft">
                        {formatDate(member.joinedAt)}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end">
                          <MemberRowActions
                            memberId={member.id}
                            memberName={isSelf ? "yourself" : member.name}
                            currentRole={member.roleKey}
                            roles={roles}
                            canChangeRole={canChangeRole}
                            canRemove={canRemove}
                          />
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
            <PanelFooter>
              <span className="flex items-center gap-1.5 font-mono text-[10px] text-ink-faint">
                <ShieldCheck className="size-3" strokeWidth={1.5} />
                Capabilities are checked on the server for every action.
              </span>
              <span className="font-mono text-[10px] text-ink-faint">
                {members.filter((member) => member.status === "active").length} active
              </span>
            </PanelFooter>
          </Panel>

          <Panel>
            <PanelHeader title="Pending invitations" meta={`${invitations.length} open`} />
            {invitations.length === 0 ? (
              <EmptyState
                compact
                icon={<Mail className="size-4" strokeWidth={1.5} />}
                title="No open invitations"
                description="Invitations expire after seven days. Create a new link to invite someone."
                action={
                  canInvite ? (
                    <Button asChild size="sm" variant="outline">
                      <Link href="/app/team?invite=1">Invite teammate</Link>
                    </Button>
                  ) : undefined
                }
              />
            ) : (
              <Table>
                <TableHead>
                  <tr>
                    <TableHeaderCell>Email</TableHeaderCell>
                    <TableHeaderCell>Role</TableHeaderCell>
                    <TableHeaderCell>Invited by</TableHeaderCell>
                    <TableHeaderCell>Expires</TableHeaderCell>
                    <TableHeaderCell className="text-right">Actions</TableHeaderCell>
                  </tr>
                </TableHead>
                <TableBody>
                  {invitations.map((invitation) => (
                    <TableRow key={invitation.id}>
                      <TableCell className="text-xs font-medium text-ink">
                        {invitation.email}
                      </TableCell>
                      <TableCell>
                        <Badge tone="outline">{roleDefinition(invitation.roleKey).name}</Badge>
                      </TableCell>
                      <TableCell className="text-xs text-ink-soft">
                        {invitation.invitedByName ?? "—"}
                      </TableCell>
                      <TableCell>
                        <span className="flex items-center gap-1.5 font-mono text-[10px] text-ink-soft">
                          <Clock3 className="size-3" strokeWidth={1.5} />
                          {formatDate(invitation.expiresAt)}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        {canInvite ? (
                          <RevokeInvitationButton
                            invitationId={invitation.id}
                            email={invitation.email}
                          />
                        ) : (
                          <span className="font-mono text-[10px] text-ink-faint">—</span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </Panel>
        </div>

        <div className="space-y-4 lg:col-span-4">
          <Panel>
            <PanelHeader title="Roles" meta="Capability sets" />
            <ul className="divide-y divide-line">
              {ROLE_KEYS.map((key) => {
                const role = roleDefinition(key);
                return (
                  <li key={key} className="px-4 py-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-medium text-ink">{role.name}</p>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-ink-faint">
                        rank {role.rank}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-ink-soft">{role.description}</p>
                    <p className="mt-1.5 font-mono text-[10px] text-ink-faint">
                      {role.capabilities.length} capabilities
                    </p>
                  </li>
                );
              })}
            </ul>
            <PanelFooter>
              <span className="font-mono text-[10px] text-ink-faint">
                Display metadata is seeded; capabilities live in code.
              </span>
            </PanelFooter>
          </Panel>

          <Panel>
            <PanelHeader title="Invitation flow" />
            <PanelBody className="space-y-3">
              <p className="flex items-start gap-2 text-xs leading-relaxed text-ink-soft">
                <Users className="mt-0.5 size-3.5 shrink-0" strokeWidth={1.5} />
                Invitations store only a SHA-256 hash of the token. The raw link is returned
                once, at creation time.
              </p>
              <p className="text-xs leading-relaxed text-ink-soft">
                Email delivery is not configured in this build. Share the link through your own
                channel. The recipient must sign in with the invited address.
              </p>
              <p className="border-t border-line pt-3 text-xs leading-relaxed text-ink-faint">
                {canInvite
                  ? "You can invite and revoke invitations for this workspace."
                  : "Your role cannot manage invitations. Ask an owner or admin."}
              </p>
            </PanelBody>
          </Panel>
        </div>
      </div>
    </div>
  );
}
