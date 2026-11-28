import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Circle,
  Inbox,
  Plug,
  Send,
  ShieldCheck,
  TriangleAlert,
  Users,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Panel, PanelHeader, PanelFooter } from "@/components/ui/panel";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState, Metric } from "@/components/ui/feedback";
import { PlatformMark } from "@/components/ui/platform-mark";
import { requireWorkspace } from "@/server/workspaces/context";
import { can } from "@/server/permissions";
import { integrationReadiness } from "@/config/env";
import {
  getOverviewCounts,
  listRecentConversations,
  listRecentExecutions,
  listSocialAccounts,
  listUpcomingPosts,
} from "@/modules/dashboard/queries";
import {
  countWorkspaceMembers,
  listPendingInvitations,
  listRecentAuditLogs,
} from "@/modules/workspaces/queries";
import { formatDateTime, formatRelative } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Overview",
};

const AUDIT_LABELS: Record<string, string> = {
  "workspace.created": "Workspace created",
  "workspace.updated": "Workspace settings updated",
  "workspace.deleted": "Workspace deleted",
  "member.invited": "Invitation created",
  "member.joined": "Member joined",
  "member.role_changed": "Member role changed",
  "member.removed": "Member removed",
  "invitation.revoked": "Invitation revoked",
};

export default async function OverviewPage() {
  const context = await requireWorkspace();
  const workspaceId = context.workspace.id;

  const [
    counts,
    accounts,
    members,
    invitations,
    upcoming,
    conversations,
    executions,
    auditLogs,
    readiness,
  ] = await Promise.all([
    getOverviewCounts(workspaceId),
    listSocialAccounts(workspaceId),
    countWorkspaceMembers(workspaceId),
    listPendingInvitations(workspaceId),
    listUpcomingPosts(workspaceId),
    listRecentConversations(workspaceId),
    listRecentExecutions(workspaceId),
    listRecentAuditLogs(workspaceId, 6),
    Promise.resolve(integrationReadiness()),
  ]);

  const canInvite = can(context.roleKey, "members:invite");
  const canConnect = can(context.roleKey, "integrations:connect");
  const metaReadiness = readiness.find((item) => item.key === "meta");
  const metaReady = Boolean(metaReadiness?.configured);

  const checklist = [
    {
      title: "Create the workspace",
      description: "Name, handle and operating timezone are set.",
      done: true,
      href: "/app/settings",
      action: "Review settings",
    },
    {
      title: "Connect a platform account",
      description: metaReady
        ? "Authorise Instagram, Facebook or WhatsApp through Meta."
        : "Requires Meta app credentials on the server. Diagnostics explain what is missing.",
      done: accounts.length > 0,
      href: "/app/connections",
      action: metaReady ? "Connect account" : "View diagnostics",
    },
    {
      title: "Invite the people who answer customers",
      description: "Roles are enforced on the server, not by hiding buttons.",
      done: members > 1 || invitations.length > 0,
      href: "/app/team",
      action: canInvite ? "Invite teammate" : "View team",
    },
    {
      title: "Publish your first post",
      description: "Publishing unlocks after an account is connected and verified.",
      done: counts.publishedPosts > 0,
      href: "/app/publisher",
      action: "Open publisher",
    },
  ];

  const completed = checklist.filter((item) => item.done).length;
  const progress = Math.round((completed / checklist.length) * 100);

  return (
    <div>
      <PageHeader
        eyebrow="Workspace"
        title="Overview"
        description={`Operating state for ${context.workspace.name}. Counts come from this workspace's own records; platform metrics appear only after an account reports them.`}
        actions={
          <>
            <Button asChild variant="outline" size="sm">
              <Link href="/app/connections">
                <Plug className="size-3.5" /> Connections
              </Link>
            </Button>
            {canInvite ? (
              <Button asChild size="sm">
                <Link href="/app/team?invite=1">
                  <Users className="size-3.5" /> Invite teammate
                </Link>
              </Button>
            ) : null}
          </>
        }
        meta={
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="flex items-center gap-1.5">
              <span className="label-mono">Plan</span>
              <Badge tone="outline">{context.workspace.plan}</Badge>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="label-mono">Your role</span>
              <Badge tone="ink">{context.roleKey}</Badge>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="label-mono">Timezone</span>
              <span className="font-mono text-2xs text-ink">{context.workspace.timezone}</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="label-mono">Meta API</span>
              <Badge tone={metaReady ? "success" : "warning"}>
                {metaReady ? "Configured" : "Not configured"}
              </Badge>
            </span>
          </div>
        }
      />

      <div className="grid grid-cols-2 divide-x divide-y divide-line border border-line bg-surface sm:grid-cols-4 sm:divide-y-0">
        <Metric
          label="Connected accounts"
          value={counts.connectedAccounts}
          note={`${accounts.length} total account${accounts.length === 1 ? "" : "s"} on record`}
        />
        <Metric
          label="Scheduled posts"
          value={counts.scheduledPosts}
          note="Queued content in this workspace"
        />
        <Metric
          label="Unread messages"
          value={counts.unreadMessages}
          note="Across connected conversations"
        />
        <Metric
          label="Active automations"
          value={counts.activeAutomations}
          note="Workflows currently enabled"
        />
      </div>

      {!metaReady ? (
        <div className="mt-4 flex flex-wrap items-start gap-3 border border-warning/30 bg-warning-soft px-4 py-3">
          <TriangleAlert className="mt-0.5 size-4 shrink-0 text-warning" strokeWidth={1.5} />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-ink">Platform connections are not available on this deployment.</p>
            <p className="mt-0.5 max-w-3xl text-xs leading-relaxed text-ink-soft">
              {metaReadiness?.required.join(", ")} must be set on the server before Meta OAuth
              can start. Nothing is simulated: Connections shows the exact missing variables.
            </p>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link href="/app/connections">Diagnostics</Link>
          </Button>
        </div>
      ) : null}

      <div className="mt-4 grid gap-4 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <Panel>
            <PanelHeader
              title="Setup checklist"
              meta={`${completed} of ${checklist.length} complete`}
              action={
                <span className="font-mono text-2xs uppercase tracking-wider text-ink-soft">
                  {progress}%
                </span>
              }
            />
            <div className="h-1 w-full bg-canvas-deep" aria-hidden>
              <div className="h-full bg-accent" style={{ width: `${progress}%` }} />
            </div>
            <ul className="divide-y divide-line">
              {checklist.map((item, index) => (
                <li key={item.title} className="flex flex-wrap items-start gap-3 px-4 py-3.5">
                  <span
                    className={
                      item.done
                        ? "mt-0.5 flex size-5 shrink-0 items-center justify-center border border-success bg-success text-white"
                        : "mt-0.5 flex size-5 shrink-0 items-center justify-center border border-line-strong text-ink-faint"
                    }
                  >
                    {item.done ? (
                      <Check className="size-3" strokeWidth={3} />
                    ) : (
                      <Circle className="size-2 fill-current" strokeWidth={0} />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-medium text-ink">{item.title}</p>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-ink-faint">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs leading-relaxed text-ink-soft">
                      {item.description}
                    </p>
                  </div>
                  <Button asChild variant="ghost" size="sm" className="shrink-0">
                    <Link href={item.href}>
                      {item.action} <ArrowRight className="size-3" />
                    </Link>
                  </Button>
                </li>
              ))}
            </ul>
          </Panel>

          <div className="grid gap-4 xl:grid-cols-2">
            <Panel>
              <PanelHeader
                title="Upcoming publishing"
                meta={`${counts.scheduledPosts} scheduled`}
                action={
                  <Link href="/app/publisher" className="label-mono hover:text-ink">
                    Open
                  </Link>
                }
              />
              {upcoming.length === 0 ? (
                <EmptyState
                  compact
                  title="Nothing scheduled"
                  description="Scheduled posts will appear here with their target accounts and send time."
                  action={
                    <Button asChild size="sm" variant="outline">
                      <Link href="/app/publisher">Open publisher</Link>
                    </Button>
                  }
                />
              ) : (
                <ul className="divide-y divide-line">
                  {upcoming.map((post) => (
                    <li key={post.id} className="flex items-center gap-3 px-4 py-3">
                      <Send className="size-3.5 shrink-0 text-ink-faint" strokeWidth={1.5} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-medium text-ink">{post.title}</p>
                        <p className="font-mono text-[10px] uppercase tracking-wider text-ink-faint">
                          {post.scheduledFor ? formatDateTime(post.scheduledFor) : "No send time"}
                        </p>
                      </div>
                      <Badge tone="warning">{post.status}</Badge>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>

            <Panel>
              <PanelHeader
                title="Recent conversations"
                meta={`${counts.unreadMessages} unread`}
                action={
                  <Link href="/app/inbox" className="label-mono hover:text-ink">
                    Open
                  </Link>
                }
              />
              {conversations.length === 0 ? (
                <EmptyState
                  compact
                  icon={<Inbox className="size-4" strokeWidth={1.5} />}
                  title="No conversations yet"
                  description="Threads arrive after a connected account receives a message."
                />
              ) : (
                <ul className="divide-y divide-line">
                  {conversations.map((thread) => (
                    <li key={thread.id} className="flex items-center gap-3 px-4 py-3">
                      <PlatformMark platform={thread.platform as "instagram" | "facebook" | "whatsapp"} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-medium text-ink">
                          {thread.subject ?? "Untitled conversation"}
                        </p>
                        <p className="truncate font-mono text-[10px] text-ink-faint">
                          {thread.lastMessagePreview ?? "No messages"}
                        </p>
                      </div>
                      <span className="shrink-0 font-mono text-[10px] text-ink-faint">
                        {formatRelative(thread.lastMessageAt)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          </div>

          <Panel>
            <PanelHeader title="Automation activity" meta={`${counts.activeAutomations} active`} />
            {executions.length === 0 ? (
              <EmptyState
                compact
                title="No workflow executions"
                description="Runs appear here with their status and failure reason once automations are enabled."
                action={
                  <Button asChild size="sm" variant="outline">
                    <Link href="/app/automations">View automations</Link>
                  </Button>
                }
              />
            ) : (
              <ul className="divide-y divide-line">
                {executions.map((execution) => (
                  <li key={execution.id} className="flex items-center gap-3 px-4 py-3">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-medium text-ink">
                        {execution.workflowName}
                      </p>
                      <p className="font-mono text-[10px] uppercase tracking-wider text-ink-faint">
                        {formatDateTime(execution.createdAt)}
                      </p>
                    </div>
                    <Badge tone={execution.status === "failed" ? "danger" : "outline"}>
                      {execution.status}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>

        <div className="space-y-4 lg:col-span-4">
          <Panel>
            <PanelHeader title="Account health" meta={`${accounts.length} total`} />
            {accounts.length === 0 ? (
              <EmptyState
                compact
                icon={<Plug className="size-4" strokeWidth={1.5} />}
                title="No accounts connected"
                description={
                  canConnect
                    ? "Connect Instagram, Facebook or WhatsApp to start operating."
                    : "Ask a workspace admin to connect an account."
                }
                action={
                  <Button asChild size="sm" variant="outline">
                    <Link href="/app/connections">Connections</Link>
                  </Button>
                }
              />
            ) : (
              <ul className="divide-y divide-line">
                {accounts.map((account) => (
                  <li key={account.id} className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <PlatformMark platform={account.platform as "instagram" | "facebook" | "whatsapp"} />
                      <p className="min-w-0 flex-1 truncate text-xs font-medium text-ink">
                        {account.displayName}
                      </p>
                      <Badge tone={account.status === "connected" ? "success" : "warning"}>
                        {account.status}
                      </Badge>
                    </div>
                    <p className="mt-1.5 font-mono text-[10px] text-ink-faint">
                      {account.username ? `@${account.username} · ` : ""}
                      {account.lastSyncedAt
                        ? `synced ${formatRelative(account.lastSyncedAt)}`
                        : "never synced"}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel>
            <PanelHeader title="Deployment readiness" meta="Server configuration" />
            <ul className="divide-y divide-line">
              {readiness.map((item) => (
                <li key={item.key} className="flex items-start gap-2.5 px-4 py-2.5">
                  <span
                    aria-hidden
                    className={
                      item.configured
                        ? "mt-1 size-1.5 shrink-0 bg-success"
                        : "mt-1 size-1.5 shrink-0 bg-warning"
                    }
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-ink">{item.label}</p>
                    <p className="mt-0.5 font-mono text-[10px] text-ink-faint">
                      {item.configured ? "Configured" : `Missing: ${item.required.join(", ")}`}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
            <PanelFooter>
              <span className="font-mono text-[10px] text-ink-faint">
                Readiness is checked at request time.
              </span>
              <Link href="/app/connections" className="label-mono hover:text-ink">
                Details
              </Link>
            </PanelFooter>
          </Panel>

          <Panel>
            <PanelHeader title="Workspace activity" meta="Audit log" />
            {auditLogs.length === 0 ? (
              <EmptyState
                compact
                icon={<ShieldCheck className="size-4" strokeWidth={1.5} />}
                title="No activity recorded"
                description="Workspace and membership changes are written to the audit log."
              />
            ) : (
              <ul className="divide-y divide-line">
                {auditLogs.map((log) => (
                  <li key={log.id} className="px-4 py-2.5">
                    <p className="text-xs font-medium text-ink">
                      {AUDIT_LABELS[log.action] ?? log.action}
                    </p>
                    <p className="mt-0.5 font-mono text-[10px] text-ink-faint">
                      {log.actorName ?? log.actorEmail ?? "System"} ·{" "}
                      {formatRelative(log.createdAt)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
            <PanelFooter>
              <span className="font-mono text-[10px] text-ink-faint">
                {counts.failedJobs} failed publishing job
                {counts.failedJobs === 1 ? "" : "s"}
              </span>
              <Link href="/app/settings" className="label-mono hover:text-ink">
                Settings
              </Link>
            </PanelFooter>
          </Panel>
        </div>
      </div>
    </div>
  );
}
