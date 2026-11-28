import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, ShieldCheck, TriangleAlert, UserRound } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Panel, PanelHeader, PanelBody, PanelFooter } from "@/components/ui/panel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DeleteWorkspaceDialog,
  WorkspaceSettingsForm,
} from "@/components/settings/settings-client";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { requireWorkspace } from "@/server/workspaces/context";
import { can, roleDefinition } from "@/server/permissions";
import { getSubscription, listRecentAuditLogs } from "@/modules/workspaces/queries";
import { formatDateTime, formatRelative, initials } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Settings",
  description: "Workspace profile, operating preferences and account security.",
};

export default async function SettingsPage() {
  const context = await requireWorkspace();
  const [auditLogs, subscription] = await Promise.all([
    listRecentAuditLogs(context.workspace.id, 12),
    getSubscription(context.workspace.id),
  ]);

  const canUpdate = can(context.roleKey, "workspace:update");
  const canDelete = can(context.roleKey, "workspace:delete") && context.roleKey === "owner";
  const role = roleDefinition(context.roleKey);

  return (
    <div>
      <PageHeader
        eyebrow="Manage"
        title="Settings"
        description="Workspace identity, operating preferences and the controls that only an owner should hold."
        meta={
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span className="flex items-center gap-1.5">
              <span className="label-mono">Handle</span>
              <span className="font-mono text-2xs text-ink">@{context.workspace.slug}</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="label-mono">Plan</span>
              <Badge tone="outline">{context.workspace.plan}</Badge>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="label-mono">Created</span>
              <span className="font-mono text-2xs text-ink">
                {formatDateTime(context.workspace.createdAt)}
              </span>
            </span>
          </div>
        }
      />

      <div className="grid gap-4 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <Panel>
            <PanelHeader
              title="Workspace profile"
              meta={canUpdate ? "Editable" : "Read-only for your role"}
            />
            <PanelBody>
              <WorkspaceSettingsForm
                workspace={{
                  name: context.workspace.name,
                  description: context.workspace.description,
                  timezone: context.workspace.timezone,
                  slug: context.workspace.slug,
                }}
                canUpdate={canUpdate}
              />
            </PanelBody>
          </Panel>

          <Panel>
            <PanelHeader title="Audit log" meta="Most recent events" />
            <ul className="divide-y divide-line">
              {auditLogs.length === 0 ? (
                <li className="px-4 py-8 text-center text-xs text-ink-soft">
                  No audit events recorded yet.
                </li>
              ) : (
                auditLogs.map((log) => (
                  <li key={log.id} className="flex items-start gap-3 px-4 py-2.5">
                    <span aria-hidden className="mt-1.5 size-1 shrink-0 bg-line-strong" />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-ink">{log.action}</p>
                      <p className="mt-0.5 font-mono text-[10px] text-ink-faint">
                        {log.actorName ?? log.actorEmail ?? "System"} ·{" "}
                        {formatDateTime(log.createdAt)}
                        {log.targetType ? ` · ${log.targetType}` : ""}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-[10px] text-ink-faint">
                      {formatRelative(log.createdAt)}
                    </span>
                  </li>
                ))
              )}
            </ul>
            <PanelFooter>
              <span className="font-mono text-[10px] text-ink-faint">
                Audit records are append-only from the interface.
              </span>
              <span className="font-mono text-[10px] text-ink-faint">
                Showing {auditLogs.length} of latest 12
              </span>
            </PanelFooter>
          </Panel>

          <Panel className={canDelete ? "border-danger/40" : undefined}>
            <PanelHeader
              title="Danger zone"
              meta={canDelete ? "Owner only" : "Restricted"}
              action={<TriangleAlert className="size-3.5 text-danger" strokeWidth={1.5} />}
            />
            <PanelBody className="flex flex-wrap items-start justify-between gap-4">
              <div className="max-w-xl">
                <p className="text-sm font-medium text-ink">Delete this workspace</p>
                <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                  Soft-deletes the workspace and removes it from every member’s switcher.
                  Connected accounts, contacts and content remain in the database but are
                  excluded from all application queries. This cannot be undone here.
                </p>
                {!canDelete ? (
                  <p className="mt-2 text-xs leading-relaxed text-ink-faint">
                    Only the workspace owner can delete it.
                  </p>
                ) : null}
              </div>
              {canDelete ? (
                <DeleteWorkspaceDialog
                  workspaceId={context.workspace.id}
                  workspaceName={context.workspace.name}
                  workspaceSlug={context.workspace.slug}
                />
              ) : (
                <Button variant="outline" size="sm" disabled>
                  Delete workspace
                </Button>
              )}
            </PanelBody>
          </Panel>
        </div>

        <div className="space-y-4 lg:col-span-4">
          <Panel>
            <PanelHeader title="Your account" />
            <PanelBody className="space-y-4">
              <div className="flex items-center gap-2.5">
                <Avatar className="size-9">
                  <AvatarFallback>{initials(context.user.name)}</AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-ink">{context.user.name}</p>
                  <p className="truncate font-mono text-[10px] text-ink-faint">
                    {context.user.email}
                  </p>
                </div>
              </div>
              <dl className="space-y-2 border-t border-line pt-3">
                <div className="flex items-center justify-between gap-2">
                  <dt className="label-mono">Workspace role</dt>
                  <dd className="text-xs text-ink">{role.name}</dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="label-mono">Session</dt>
                  <dd className="font-mono text-[10px] text-ink-soft">HTTP-only cookie</dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="label-mono">Account ID</dt>
                  <dd className="font-mono text-[10px] text-ink-faint">
                    {context.user.id.slice(0, 8)}…
                  </dd>
                </div>
              </dl>
              <div className="border-t border-line pt-3">
                <SignOutButton className="border border-line-strong px-2.5" />
              </div>
            </PanelBody>
          </Panel>

          <Panel>
            <PanelHeader title="Billing state" />
            <PanelBody className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-ink-soft">Plan</span>
                <Badge tone="outline">{context.workspace.plan}</Badge>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-ink-soft">Subscription status</span>
                <span className="font-mono text-[10px] uppercase tracking-wider text-ink">
                  {subscription?.status ?? "not created"}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-ink-soft">Seats</span>
                <span className="font-mono text-[10px] text-ink">
                  {subscription?.seats ?? "—"}
                </span>
              </div>
              <p className="border-t border-line pt-3 text-xs leading-relaxed text-ink-faint">
                Billing is not enabled during early access. No payment method is stored.
              </p>
              <Button asChild variant="outline" size="sm" className="w-full">
                <Link href="/app/billing">Open billing</Link>
              </Button>
            </PanelBody>
          </Panel>

          <Panel>
            <PanelHeader title="Security and legal" />
            <ul className="divide-y divide-line">
              {[
                { label: "Security overview", href: "/legal/security" },
                { label: "Privacy policy", href: "/legal/privacy" },
                { label: "Terms of service", href: "/legal/terms" },
              ].map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="flex items-center justify-between gap-2 px-4 py-2.5 text-xs text-ink-soft transition-colors hover:bg-canvas-deep hover:text-ink"
                  >
                    {item.label}
                    <ExternalLink className="size-3 text-ink-faint" strokeWidth={1.5} />
                  </Link>
                </li>
              ))}
            </ul>
            <PanelFooter>
              <span className="flex items-center gap-1.5 font-mono text-[10px] text-ink-faint">
                <ShieldCheck className="size-3" strokeWidth={1.5} />
                Tenant isolation is enforced server-side.
              </span>
            </PanelFooter>
          </Panel>

          <Panel>
            <PanelHeader title="Not built yet" />
            <PanelBody className="space-y-2">
              {[
                "Email change and password reset",
                "Two-factor authentication",
                "Personal notification preferences",
                "Workspace handle changes",
              ].map((item) => (
                <p key={item} className="flex items-start gap-2 text-xs leading-relaxed text-ink-soft">
                  <UserRound className="mt-0.5 size-3 shrink-0 text-ink-faint" strokeWidth={1.5} />
                  {item}
                </p>
              ))}
            </PanelBody>
          </Panel>
        </div>
      </div>
    </div>
  );
}
