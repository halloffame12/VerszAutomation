import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, Check, Clock3, Mail, TriangleAlert } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Panel, PanelHeader, PanelBody, PanelFooter } from "@/components/ui/panel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { requireWorkspace } from "@/server/workspaces/context";
import { integrationReadiness } from "@/config/env";
import { SITE } from "@/config/site";

export const metadata: Metadata = {
  title: "Help & Support",
  description: "What is built, what is not, and how to reach the team.",
};

const ROADMAP = [
  {
    stage: "Stage 1",
    title: "Foundation",
    status: "Shipped",
    tone: "success" as const,
    items: [
      "Design system and marketing site",
      "Email and password authentication",
      "Workspaces, roles, invitations",
      "Database schema and migrations",
      "Dashboard shell and audit log",
    ],
  },
  {
    stage: "Stage 2",
    title: "Core application",
    status: "In progress",
    tone: "warning" as const,
    items: [
      "Meta OAuth and encrypted credentials",
      "Webhook receiver with deduplication",
      "Account sync and diagnostics",
    ],
  },
  {
    stage: "Stage 3",
    title: "Platform features",
    status: "Planned",
    tone: "outline" as const,
    items: ["Publisher", "Unified inbox", "Contact and lead records"],
  },
  {
    stage: "Stage 4",
    title: "Operations",
    status: "Planned",
    tone: "outline" as const,
    items: ["Automation engine", "AI Studio", "Campaigns", "Analytics"],
  },
];

const BUILT = [
  "Marketing site and legal drafts",
  "Sign up, sign in, sign out",
  "Workspace creation and switching",
  "Member roles, invitations and removal",
  "Workspace settings and soft deletion",
  "Audit log for workspace events",
  "Platform connection diagnostics",
  "Honest empty states across the app",
];

export default async function HelpPage() {
  await requireWorkspace();
  const readiness = integrationReadiness();

  return (
    <div>
      <PageHeader
        eyebrow="Support"
        title="Help & Support"
        description="An honest map of what works today, what is next, and how to get a person on the line."
        actions={
          <Button asChild size="sm">
            <a href={`mailto:${SITE.supportEmail}`}>
              <Mail className="size-3.5" /> Email support
            </a>
          </Button>
        }
      />

      <div className="grid gap-4 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <Panel>
            <PanelHeader title="What is built" meta="This repository" />
            <ul className="grid sm:grid-cols-2">
              {BUILT.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2 border-b border-line px-4 py-2.5 text-xs leading-relaxed text-ink-soft"
                >
                  <Check className="mt-0.5 size-3 shrink-0 text-success" strokeWidth={2.5} />
                  {item}
                </li>
              ))}
            </ul>
            <PanelFooter>
              <span className="font-mono text-[10px] text-ink-faint">
                Stage 1 foundation. Integrations are next.
              </span>
              <Link href="/app/connections" className="label-mono hover:text-ink">
                Diagnostics
              </Link>
            </PanelFooter>
          </Panel>

          <Panel>
            <PanelHeader title="Roadmap" meta="Public on purpose" />
            <div className="divide-y divide-line">
              {ROADMAP.map((stage) => (
                <div key={stage.stage} className="px-4 py-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="label-mono">{stage.stage}</span>
                      <span className="text-sm font-medium text-ink">{stage.title}</span>
                    </div>
                    <Badge tone={stage.tone}>{stage.status}</Badge>
                  </div>
                  <ul className="mt-2 grid gap-1 sm:grid-cols-2">
                    {stage.items.map((item) => (
                      <li key={item} className="flex items-start gap-1.5 text-xs text-ink-soft">
                        <span aria-hidden className="mt-1.5 size-1 shrink-0 bg-line-strong" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Panel>

          <Panel>
            <PanelHeader title="Common questions" />
            <div className="divide-y divide-line">
              {[
                {
                  q: "Why can’t I connect an Instagram account?",
                  a: "The OAuth callback and webhook receiver are not implemented yet. The Connections page lists the server variables and platform requirements the flow needs.",
                },
                {
                  q: "Why do some numbers show as unavailable?",
                  a: "VERSZ only renders metrics that a connected platform reports. If a metric is missing, it is shown as unavailable rather than estimated.",
                },
                {
                  q: "Can I invite someone without email delivery?",
                  a: "Yes. Invitations produce a single-use link that you can share directly. Email sending is intentionally not configured in this build.",
                },
                {
                  q: "How do I change my password?",
                  a: "Password reset and email change are not built yet. Create a new account or contact support if you are locked out.",
                },
                {
                  q: "Is billing live?",
                  a: "No. Workspaces run on the Free plan with no card. The Billing page shows plan limits for planning only.",
                },
              ].map((item) => (
                <details key={item.q} className="group px-4 py-3">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-medium text-ink [&::-webkit-details-marker]:hidden">
                    {item.q}
                    <span className="font-mono text-ink-faint transition-transform group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="mt-2 max-w-2xl text-xs leading-relaxed text-ink-soft">{item.a}</p>
                </details>
              ))}
            </div>
          </Panel>
        </div>

        <div className="space-y-4 lg:col-span-4">
          <Panel>
            <PanelHeader title="Contact" />
            <PanelBody className="space-y-3">
              <a
                href={`mailto:${SITE.supportEmail}`}
                className="flex items-center gap-2 text-sm font-medium text-ink hover:text-accent"
              >
                <Mail className="size-3.5" strokeWidth={1.5} />
                {SITE.supportEmail}
              </a>
              <p className="flex items-start gap-2 text-xs leading-relaxed text-ink-soft">
                <Clock3 className="mt-0.5 size-3.5 shrink-0" strokeWidth={1.5} />
                One business day, Monday to Friday. Include the workspace handle and the exact
                action that failed.
              </p>
              <div className="border-t border-line pt-3">
                <Button asChild variant="outline" size="sm" className="w-full">
                  <Link href="/contact">
                    Contact form <ArrowRight className="size-3" />
                  </Link>
                </Button>
              </div>
            </PanelBody>
          </Panel>

          <Panel>
            <PanelHeader title="Service status" meta="Per deployment" />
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
                      {item.configured ? "Configured" : "Not configured"}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
            <PanelFooter>
              <span className="flex items-center gap-1.5 font-mono text-[10px] text-ink-faint">
                <TriangleAlert className="size-3" strokeWidth={1.5} />
                No uptime history is recorded yet.
              </span>
            </PanelFooter>
          </Panel>

          <Panel>
            <PanelHeader title="Documentation" />
            <ul className="divide-y divide-line">
              {[
                { label: "Platform support", href: "/platforms" },
                { label: "Feature overview", href: "/features" },
                { label: "Security model", href: "/legal/security" },
                { label: "Pricing", href: "/pricing" },
              ].map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="flex items-center justify-between gap-2 px-4 py-2.5 text-xs text-ink-soft transition-colors hover:bg-canvas-deep hover:text-ink"
                  >
                    <span className="flex items-center gap-2">
                      <BookOpen className="size-3" strokeWidth={1.5} />
                      {item.label}
                    </span>
                    <ArrowRight className="size-3 text-ink-faint" strokeWidth={1.5} />
                  </Link>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </div>
  );
}
