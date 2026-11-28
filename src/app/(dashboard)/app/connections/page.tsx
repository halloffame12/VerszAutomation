import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Info,
  KeyRound,
  Lock,
  Plug,
  ShieldCheck,
  Webhook,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Panel, PanelHeader, PanelBody, PanelFooter } from "@/components/ui/panel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/feedback";
import { PlatformMark } from "@/components/ui/platform-mark";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@/components/ui/table";
import {
  AccountDiagnosticsDialog,
  ConnectPlatformButton,
  CopyVariables,
  DisconnectAccountButton,
  ManualWhatsAppModal,
  SyncAccountButton,
} from "@/components/integrations/connections-client";
import { requireWorkspace } from "@/server/workspaces/context";
import { can } from "@/server/permissions";
import { integrationReadiness } from "@/config/env";
import { listSocialAccounts } from "@/modules/dashboard/queries";
import { formatDateTime } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Connections",
  description: "Platform connection status, Meta integrations and diagnostics.",
};

const PLATFORM_REQUIREMENTS = [
  {
    platform: "instagram" as const,
    name: "Instagram",
    accountType: "Business or Creator account",
    scopes: [
      "instagram_basic",
      "instagram_content_publish",
      "instagram_manage_messages",
      "pages_show_list",
      "pages_read_engagement",
    ],
    note: "The account must be linked to a Facebook Page you can manage. Personal accounts are not supported by the Meta Graph API.",
  },
  {
    platform: "facebook" as const,
    name: "Facebook",
    accountType: "Facebook Page",
    scopes: ["pages_show_list", "pages_manage_posts", "pages_read_engagement", "pages_messaging"],
    note: "Publishing acts as the Page. Your Meta user needs a Page role that includes content and messaging permissions.",
  },
  {
    platform: "whatsapp" as const,
    name: "WhatsApp",
    accountType: "WhatsApp Business Account",
    scopes: ["whatsapp_business_messaging", "whatsapp_business_management"],
    note: "Requires a verified Meta business portfolio, an approved display name and a phone number that is not active on the consumer app.",
  },
];

const FLOW_STEPS = [
  {
    title: "1. Meta Developer App",
    body: "Ensure your Meta app has Facebook Login, Instagram Graph API, and WhatsApp products configured with valid callback URIs.",
  },
  {
    title: "2. OAuth Authorization",
    body: "Click Connect below to initiate the cryptographically signed OAuth flow, grant permissions, and link your Page or Professional account.",
  },
  {
    title: "3. Webhook Delivery",
    body: "Realtime messaging and engagement arrive through the signed webhook endpoint (/api/webhooks/meta).",
  },
  {
    title: "4. Token & Health Diagnostics",
    body: "Tokens are encrypted with AES-256-GCM. Inspect live token validity, expiration, and granted scopes at any time.",
  },
];

export default async function ConnectionsPage() {
  const context = await requireWorkspace();
  const accounts = await listSocialAccounts(context.workspace.id);
  const readiness = integrationReadiness();
  const meta = readiness.find((item) => item.key === "meta");
  const encryption = readiness.find((item) => item.key === "encryption");
  const metaReady = Boolean(meta?.configured);
  const canConnect = can(context.roleKey, "integrations:connect");
  const canDisconnect = can(context.roleKey, "integrations:disconnect");

  const missingMeta =
    meta?.required.filter((name) => {
      return !process.env[name];
    }) ?? [];

  return (
    <div>
      <PageHeader
        eyebrow="Integrations"
        title="Connections"
        description="The unified control plane to manage connected Meta platform accounts, token health, and webhook diagnostics."
        actions={
          <Badge tone={metaReady ? "success" : "warning"}>
            {metaReady ? "Meta Integration Ready" : "Meta App Config Missing"}
          </Badge>
        }
        meta={
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span className="flex items-center gap-1.5">
              <span className="label-mono">Meta app</span>
              <Badge tone={metaReady ? "success" : "warning"}>
                {metaReady ? "Configured" : "Not configured"}
              </Badge>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="label-mono">Token encryption</span>
              <Badge tone={encryption?.configured ? "success" : "warning"}>
                {encryption?.configured ? "Ready" : "Not configured"}
              </Badge>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="label-mono">Connected accounts</span>
              <span className="font-mono text-2xs text-ink">{accounts.length}</span>
            </span>
          </div>
        }
      />

      <div className="grid gap-4 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <Panel>
            <PanelHeader
              title="Connect platform accounts"
              meta="Official Meta OAuth & Direct API"
              action={
                <div className="flex flex-wrap items-center gap-2">
                  <ConnectPlatformButton
                    platform="instagram"
                    name="Instagram"
                    disabled={!metaReady || !canConnect}
                  />
                  <ConnectPlatformButton
                    platform="facebook"
                    name="Facebook"
                    disabled={!metaReady || !canConnect}
                  />
                  <ConnectPlatformButton
                    platform="whatsapp"
                    name="WhatsApp"
                    disabled={!metaReady || !canConnect}
                  />
                  <ManualWhatsAppModal />
                </div>
              }
            />
            <PanelBody className="space-y-4">
              {!metaReady ? (
                <div className="flex items-start gap-3 border border-warning/30 bg-warning-soft px-3 py-3">
                  <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning" strokeWidth={1.5} />
                  <div>
                    <p className="text-sm font-medium text-ink">
                      Meta App credentials are required to initiate OAuth.
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                      Configure <code className="font-mono font-bold">META_APP_ID</code> and{" "}
                      <code className="font-mono font-bold">META_APP_SECRET</code> in{" "}
                      <code className="font-mono font-bold">.env.local</code> to enable the official Meta OAuth flow. You can also connect WhatsApp directly using a System User token.
                    </p>
                  </div>
                </div>
              ) : null}

              <div>
                <p className="label-mono-strong">Connection architecture</p>
                <ol className="mt-2 divide-y divide-line border-y border-line">
                  {FLOW_STEPS.map((step) => (
                    <li key={step.title} className="py-2.5">
                      <p className="text-xs font-medium text-ink">{step.title}</p>
                      <p className="mt-0.5 max-w-2xl text-xs leading-relaxed text-ink-soft">
                        {step.body}
                      </p>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="flex flex-wrap items-center gap-2 border-t border-line pt-4">
                <Button asChild variant="outline" size="sm">
                  <Link href="/app/help">
                    Integration roadmap <ArrowRight className="size-3" />
                  </Link>
                </Button>
                <span className="text-xs text-ink-soft">
                  {canConnect
                    ? "Your role can connect and synchronize platform accounts."
                    : "Your role does not have permission to connect accounts."}
                </span>
              </div>
            </PanelBody>
          </Panel>

          <Panel>
            <PanelHeader title="Connected accounts" meta={`${accounts.length} on record`} />
            {accounts.length === 0 ? (
              <EmptyState
                icon={<Plug className="size-4" strokeWidth={1.5} />}
                title="No accounts connected"
                description="Connect your Instagram, Facebook Pages, or WhatsApp Business account above to begin automated messaging, content publishing, and engagement."
              />
            ) : (
              <Table>
                <TableHead>
                  <tr>
                    <TableHeaderCell>Account</TableHeaderCell>
                    <TableHeaderCell>Platform</TableHeaderCell>
                    <TableHeaderCell>Type</TableHeaderCell>
                    <TableHeaderCell>Status</TableHeaderCell>
                    <TableHeaderCell>Token expiry</TableHeaderCell>
                    <TableHeaderCell>Last sync</TableHeaderCell>
                    <TableHeaderCell>Actions</TableHeaderCell>
                  </tr>
                </TableHead>
                <TableBody>
                  {accounts.map((account) => (
                    <TableRow key={account.id}>
                      <TableCell>
                        <p className="text-xs font-medium text-ink">{account.displayName}</p>
                        <p className="font-mono text-[10px] text-ink-faint">
                          {account.username ? `@${account.username}` : account.id.slice(0, 8)}
                        </p>
                      </TableCell>
                      <TableCell>
                        <PlatformMark
                          platform={account.platform as "instagram" | "facebook" | "whatsapp"}
                          withLabel
                        />
                      </TableCell>
                      <TableCell className="text-xs text-ink-soft">
                        {account.accountType ?? "—"}
                      </TableCell>
                      <TableCell>
                        <Badge tone={account.status === "connected" ? "success" : "warning"}>
                          {account.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-mono text-[10px] text-ink-soft">
                        {account.tokenExpiresAt ? formatDateTime(account.tokenExpiresAt) : "Long-lived"}
                      </TableCell>
                      <TableCell className="font-mono text-[10px] text-ink-soft">
                        {account.lastSyncedAt ? formatDateTime(account.lastSyncedAt) : "Never"}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <AccountDiagnosticsDialog
                            accountId={account.id}
                            displayName={account.displayName}
                          />
                          {canConnect ? <SyncAccountButton accountId={account.id} /> : null}
                          {canDisconnect ? (
                            <DisconnectAccountButton
                              accountId={account.id}
                              displayName={account.displayName}
                            />
                          ) : null}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
            <PanelFooter>
              <span className="flex items-center gap-1.5 font-mono text-[10px] text-ink-faint">
                <Lock className="size-3" strokeWidth={1.5} />
                Tokens are encrypted at rest with AES-256-GCM and never sent to client JavaScript.
              </span>
            </PanelFooter>
          </Panel>

          <Panel>
            <PanelHeader title="Platform requirements" meta="Official Meta API specifications" />
            <div className="divide-y divide-line">
              {PLATFORM_REQUIREMENTS.map((platform) => (
                <div key={platform.platform} className="px-4 py-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <PlatformMark platform={platform.platform} />
                      <p className="text-sm font-medium text-ink">{platform.name}</p>
                    </div>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-ink-faint">
                      {platform.accountType}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-ink-soft">{platform.note}</p>
                  <ul className="mt-2.5 flex flex-wrap gap-1.5">
                    {platform.scopes.map((scope) => (
                      <li
                        key={scope}
                        className="border border-line bg-canvas-deep px-1.5 py-0.5 font-mono text-[10px] text-ink-soft"
                      >
                        {scope}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Panel>
        </div>

        <div className="space-y-4 lg:col-span-4">
          <Panel>
            <PanelHeader
              title="Server configuration"
              action={<CopyVariables variables={readiness.flatMap((item) => item.required)} />}
            />
            <ul className="divide-y divide-line">
              {readiness.map((item) => (
                <li key={item.key} className="px-4 py-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-medium text-ink">{item.label}</p>
                    <Badge tone={item.configured ? "success" : "warning"}>
                      {item.configured ? "Ready" : "Missing"}
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-ink-soft">{item.detail}</p>
                  <p className="mt-1.5 font-mono text-[10px] leading-4 text-ink-faint">
                    {item.required.join(" · ")}
                  </p>
                </li>
              ))}
            </ul>
            <PanelFooter>
              <span className="font-mono text-[10px] text-ink-faint">
                Set in .env.local or the host environment.
              </span>
            </PanelFooter>
          </Panel>

          {!metaReady ? (
            <Panel>
              <PanelHeader title="Missing Meta variables" />
              <PanelBody className="space-y-3">
                <p className="text-xs leading-relaxed text-ink-soft">
                  These are absent from the running process:
                </p>
                <ul className="space-y-1.5">
                  {(missingMeta.length > 0 ? missingMeta : meta?.required ?? []).map((name) => (
                    <li
                      key={name}
                      className="flex items-center gap-2 border border-line bg-canvas px-2 py-1.5 font-mono text-[10px] text-ink"
                    >
                      <KeyRound className="size-3 shrink-0 text-warning" strokeWidth={1.5} />
                      {name}
                    </li>
                  ))}
                </ul>
              </PanelBody>
            </Panel>
          ) : null}

          <Panel>
            <PanelHeader title="Security & Compliance" />
            <ul className="divide-y divide-line">
              {[
                {
                  icon: ShieldCheck,
                  title: "Encrypted Credentials",
                  body: "AES-256-GCM envelope encryption with key versioning and safe rotation.",
                },
                {
                  icon: Lock,
                  title: "Tenant Isolation",
                  body: "Strict workspace scoping. Account tokens cannot be accessed across workspaces.",
                },
                {
                  icon: Webhook,
                  title: "Signed Webhooks",
                  body: "HMAC-SHA256 signature verification with duplicate event rejection.",
                },
                {
                  icon: Info,
                  title: "Revocation",
                  body: "Disconnecting safely deletes our encrypted token. Full audit trail recorded.",
                },
              ].map((item) => (
                <li key={item.title} className="flex gap-2.5 px-4 py-3">
                  <item.icon className="mt-0.5 size-3.5 shrink-0 text-ink-soft" strokeWidth={1.5} />
                  <div>
                    <p className="text-xs font-medium text-ink">{item.title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-ink-soft">{item.body}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel>
            <PanelHeader title="Integration Status" />
            <PanelBody className="space-y-2.5">
              {[
                { label: "Credential encryption", ready: Boolean(encryption?.configured) },
                { label: "Meta app credentials", ready: metaReady },
                { label: "OAuth callback route", ready: true },
                { label: "Webhook receiver", ready: true },
                { label: "Account sync & diagnostics", ready: true },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between gap-2">
                  <span className="text-xs text-ink-soft">{item.label}</span>
                  {item.ready ? (
                    <span className="flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-success">
                      <Check className="size-3" strokeWidth={2.5} /> Ready
                    </span>
                  ) : (
                    <span className="font-mono text-[10px] uppercase tracking-wider text-warning">
                      Missing Env
                    </span>
                  )}
                </div>
              ))}
            </PanelBody>
          </Panel>
        </div>
      </div>
    </div>
  );
}
