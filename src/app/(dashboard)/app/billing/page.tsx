import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CreditCard, Info, Lock } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Panel, PanelHeader, PanelBody, PanelFooter } from "@/components/ui/panel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { requireWorkspace } from "@/server/workspaces/context";
import { can } from "@/server/permissions";
import { countWorkspaceMembers, getSubscription } from "@/modules/workspaces/queries";
import { getOverviewCounts } from "@/modules/dashboard/queries";
import { PLANS } from "@/config/site";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Billing",
  description: "Current plan, usage against limits and billing availability.",
};

export default async function BillingPage() {
  const context = await requireWorkspace();

  const [subscription, members, counts] = await Promise.all([
    getSubscription(context.workspace.id),
    countWorkspaceMembers(context.workspace.id),
    getOverviewCounts(context.workspace.id),
  ]);

  const currentPlan = PLANS.find((plan) => plan.key === context.workspace.plan) ?? PLANS[0]!;
  const canManage = can(context.roleKey, "billing:manage");

  const usage = [
    {
      label: "Workspaces owned",
      used: context.workspaces.filter((workspace) => workspace.roleKey === "owner").length,
      limit: currentPlan.workspaces,
    },
    { label: "Team members", used: members, limit: currentPlan.seats },
    {
      label: "Connected accounts",
      used: counts.connectedAccounts,
      limit: currentPlan.accounts,
    },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="Manage"
        title="Billing"
        description="The plan this workspace is on, how usage compares with its limits, and what is not available yet."
        actions={<Badge tone="warning">Billing not enabled</Badge>}
        meta={
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span className="flex items-center gap-1.5">
              <span className="label-mono">Plan</span>
              <Badge tone="outline">{currentPlan.name}</Badge>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="label-mono">Status</span>
              <Badge tone={subscription?.status === "active" ? "success" : "warning"}>
                {subscription?.status ?? "not created"}
              </Badge>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="label-mono">Payment method</span>
              <span className="font-mono text-2xs text-ink-faint">None on file</span>
            </span>
          </div>
        }
      />

      <div className="grid gap-4 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <Panel>
            <PanelHeader
              title="Current plan"
              meta={currentPlan.price === "$0" ? "No charge" : currentPlan.price}
              action={<Badge tone="success">Active</Badge>}
            />
            <PanelBody className="space-y-4">
              <div className="flex flex-wrap items-baseline gap-2">
                <span className="font-display text-3xl tracking-tight text-ink">
                  {currentPlan.name}
                </span>
                <span className="font-mono text-2xs uppercase tracking-wider text-ink-soft">
                  {currentPlan.price} · {currentPlan.cadence}
                </span>
              </div>
              <p className="max-w-2xl text-sm leading-relaxed text-ink-soft">
                {currentPlan.summary}
              </p>

              <div className="divide-y divide-line border-y border-line">
                {usage.map((row) => (
                  <div key={row.label} className="flex items-center justify-between gap-3 py-2.5">
                    <span className="text-xs text-ink-soft">{row.label}</span>
                    <span className="font-mono text-xs text-ink">
                      {row.used}
                      <span className="text-ink-faint"> / {row.limit}</span>
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex items-start gap-2 border border-warning/30 bg-warning-soft px-3 py-2.5">
                <Info className="mt-0.5 size-3.5 shrink-0 text-warning" strokeWidth={1.5} />
                <div>
                  <p className="text-xs font-medium text-ink">
                    Plan limits are displayed, not enforced by a billing system.
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-ink-soft">
                    There is no payment processor, invoice history or upgrade flow in this
                    build. Workspaces run on Free without a card. Limits are shown so the
                    product’s shape is clear, not to simulate a checkout.
                  </p>
                </div>
              </div>
            </PanelBody>
            <PanelFooter>
              <span className="flex items-center gap-1.5 font-mono text-[10px] text-ink-faint">
                <Lock className="size-3" strokeWidth={1.5} />
                No payment data is collected or stored.
              </span>
              <Button asChild variant="outline" size="sm">
                <Link href="/contact">
                  Talk to us <ArrowRight className="size-3" />
                </Link>
              </Button>
            </PanelFooter>
          </Panel>

          <Panel>
            <PanelHeader title="Plans" meta="Published for planning" />
            <div className="divide-y divide-line">
              {PLANS.map((plan) => {
                const isCurrent = plan.key === currentPlan.key;
                return (
                  <div
                    key={plan.key}
                    className={cn(
                      "flex flex-wrap items-start justify-between gap-4 px-4 py-4",
                      isCurrent && "bg-canvas",
                    )}
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-medium text-ink">{plan.name}</p>
                        {isCurrent ? <Badge tone="ink">Current</Badge> : null}
                        <Badge tone={plan.availability === "available" ? "success" : "outline"}>
                          {plan.availability === "available" ? "Available" : "Opening soon"}
                        </Badge>
                      </div>
                      <p className="mt-1 max-w-xl text-xs leading-relaxed text-ink-soft">
                        {plan.summary}
                      </p>
                      <p className="mt-1.5 font-mono text-[10px] uppercase tracking-wider text-ink-faint">
                        {plan.workspaces} · {plan.seats} · {plan.accounts}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-display text-xl tracking-tight text-ink">{plan.price}</p>
                      <p className="font-mono text-[10px] uppercase tracking-wider text-ink-faint">
                        {plan.cadence}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
            <PanelFooter>
              <span className="font-mono text-[10px] text-ink-faint">
                Prices in USD. Billing opens after early access.
              </span>
              <Link href="/pricing" className="label-mono hover:text-ink">
                Full comparison
              </Link>
            </PanelFooter>
          </Panel>
        </div>

        <div className="space-y-4 lg:col-span-4">
          <Panel>
            <PanelHeader title="Why there is no checkout" />
            <PanelBody className="space-y-3">
              <p className="flex items-start gap-2 text-xs leading-relaxed text-ink-soft">
                <CreditCard className="mt-0.5 size-3.5 shrink-0" strokeWidth={1.5} />
                A payment integration requires a processor, tax handling, webhooks and a
                reconciliation path. None of that exists yet, so this page does not pretend to
                offer it.
              </p>
              <p className="text-xs leading-relaxed text-ink-soft">
                When billing ships, this page will show the renewal date, invoice history and
                the exact limits attached to the subscription before any charge.
              </p>
            </PanelBody>
          </Panel>

          <Panel>
            <PanelHeader title="Included in every plan" />
            <ul className="divide-y divide-line">
              {[
                "Workspace-scoped data and permissions",
                "Encrypted platform credentials",
                "Audit log for workspace changes",
                "Manual data export on request",
              ].map((item) => (
                <li key={item} className="px-4 py-2.5 text-xs leading-relaxed text-ink-soft">
                  {item}
                </li>
              ))}
            </ul>
            <PanelFooter>
              <span className="font-mono text-[10px] text-ink-faint">
                {canManage
                  ? "Your role can manage billing once it exists."
                  : "Your role cannot manage billing."}
              </span>
            </PanelFooter>
          </Panel>

          <Panel>
            <PanelHeader title="Usage source" />
            <PanelBody>
              <p className="text-xs leading-relaxed text-ink-soft">
                Counts come from this workspace’s own records at request time. Platform usage
                quotas from Meta are separate and are not represented here.
              </p>
            </PanelBody>
          </Panel>
        </div>
      </div>
    </div>
  );
}
