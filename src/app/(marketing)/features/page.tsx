import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BellRing,
  CalendarClock,
  Check,
  Database,
  FileImage,
  Filter,
  Inbox,
  KeyRound,
  ListChecks,
  MessageSquareReply,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import {
  ArrowLink,
  Container,
  Eyebrow,
  Section,
  SectionHead,
} from "@/components/marketing/section";
import {
  AutomationPreview,
  InboxPreview,
  PublishingPreview,
  ReportPreview,
} from "@/components/marketing/previews";
import { CtaBand } from "@/components/marketing/cta-band";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Features",
  description:
    "Publisher, unified inbox, automations, CRM, AI Studio and analytics — one workspace with shared permissions and a single customer record.",
};

const INDEX = [
  { id: "publisher", label: "Publisher" },
  { id: "inbox", label: "Unified Inbox" },
  { id: "automation", label: "Automations" },
  { id: "crm", label: "CRM" },
  { id: "ai", label: "AI Studio" },
  { id: "analytics", label: "Analytics" },
  { id: "guardrails", label: "Guardrails" },
];

const DETAILS = [
  {
    id: "publisher",
    index: "01",
    title: "Publisher",
    lead: "One post record, platform-specific variants, real API responses.",
    body: "A caption that fits Instagram will not automatically fit a WhatsApp template. The publisher keeps a single intent and lets each platform variant carry its own format, media rules and approval state. Validation happens before a job is queued, so obvious failures never reach Meta.",
    bullets: [
      { icon: FileImage, text: "Image, carousel, Reel and video variants with dimension checks" },
      { icon: CalendarClock, text: "Drafts, scheduled jobs and immediate publishing" },
      { icon: ListChecks, text: "Per-variant attempt history and external response records" },
      { icon: BellRing, text: "Retries with a bounded attempt budget, never silent failures" },
    ],
  },
  {
    id: "inbox",
    index: "02",
    title: "Unified Inbox",
    lead: "Every channel, one queue, one customer record.",
    body: "Conversations from Instagram, Messenger and WhatsApp share a single interface but keep their platform identity. Replies respect the rules of the channel they are sent on. Internal notes stay internal, and assignment history is preserved.",
    bullets: [
      { icon: Inbox, text: "Shared queue with unread state, filters and search" },
      { icon: Users, text: "Assignment, status and internal notes with history" },
      { icon: MessageSquareReply, text: "AI reply drafts that require human approval" },
      { icon: Database, text: "Promote a conversation into a contact or lead in one step" },
    ],
  },
  {
    id: "automation",
    index: "03",
    title: "Automations",
    lead: "A workflow engine with an audit trail, not a diagram.",
    body: "Triggers, conditions and actions are independently extensible server primitives. Executions are idempotent, capped by depth and hourly limits, and written to a step log. When a workflow fails, you can see the exact step and the provider response.",
    bullets: [
      { icon: Filter, text: "Keyword, platform, tag, assignment and business-hours conditions" },
      { icon: MessageSquareReply, text: "Reply, assign, tag, create lead, notify and wait actions" },
      { icon: ShieldCheck, text: "Loop protection, execution limits and retry budgets" },
      { icon: ListChecks, text: "Per-step execution logs with error context" },
    ],
  },
  {
    id: "crm",
    index: "04",
    title: "CRM",
    lead: "A customer record that starts in the conversation.",
    body: "Contacts are created from real interactions, not imported spreadsheets. Tags, notes, lifecycle stage, assigned owner and conversation history live beside the lead they belong to. Source platform is recorded so you can see where demand actually comes from.",
    bullets: [
      { icon: Users, text: "Contacts with platform identity and lifecycle stage" },
      { icon: Database, text: "Leads with value, owner, source and conversation link" },
      { icon: ListChecks, text: "Notes, tags and customer events on a single timeline" },
      { icon: Inbox, text: "Full conversation history attached to the contact" },
    ],
  },
  {
    id: "ai",
    index: "05",
    title: "AI Studio",
    lead: "Provider-independent assistance with workspace limits.",
    body: "The AI layer is an interface, not a vendor lock-in. Gemini is the first provider; the service contract allows others. Requests are scoped to a workspace, counted against a usage limit and validated before structured output is trusted. Nothing is sent to a customer without an approval path.",
    bullets: [
      { icon: Sparkles, text: "Captions, hashtags, content ideas and post variations" },
      { icon: MessageSquareReply, text: "Reply suggestions, summaries and lead classification" },
      { icon: ShieldCheck, text: "Timeouts, provider error handling and schema validation" },
      { icon: KeyRound, text: "Keys stay server-side; usage is tracked per workspace" },
    ],
  },
  {
    id: "analytics",
    index: "06",
    title: "Analytics",
    lead: "Real snapshots, explicit gaps.",
    body: "Metrics are collected from connected platform APIs and stored as dated snapshots. Internal operational metrics — conversation volume, response time, automation success — come from your own event history. Unsupported platform metrics render as unavailable, never as estimates.",
    bullets: [
      { icon: Database, text: "Account and post snapshots with source attribution" },
      { icon: MessageSquareReply, text: "Conversation volume and response-time reporting" },
      { icon: ListChecks, text: "Automation success and failure rates" },
      { icon: CalendarClock, text: "Date and account filtering across reports" },
    ],
  },
] as const;

export default function FeaturesPage() {
  return (
    <>
      <Container>
        <div className="border-b border-line px-5 py-14 sm:px-8 lg:py-20">
          <Eyebrow index="Features">The product</Eyebrow>
          <h1 className="mt-5 max-w-4xl text-display font-medium text-balance">
            Everything between the post and the customer.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-ink-soft text-pretty">
            VERSZ is not a scheduler with a chat tab. It is a shared operating record for
            publishing, conversations, leads and the rules that connect them — with
            permissions and limits enforced on the server.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/signup">
                Start free <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/platforms">Platform support</Link>
            </Button>
          </div>
        </div>

        <nav aria-label="Feature sections" className="flex flex-wrap gap-x-6 gap-y-2 border-b border-line px-5 py-3 sm:px-8">
          {INDEX.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className="label-mono transition-colors hover:text-ink"
            >
              {item.label}
            </a>
          ))}
        </nav>
      </Container>

      {DETAILS.map((detail, index) => {
        const preview =
          detail.id === "publisher" ? (
            <PublishingPreview />
          ) : detail.id === "inbox" ? (
            <InboxPreview />
          ) : detail.id === "automation" ? (
            <AutomationPreview />
          ) : detail.id === "analytics" ? (
            <ReportPreview />
          ) : (
            <FeatureGrid module={detail.title} />
          );

        const reversed = index % 2 === 1;

        return (
          <Container key={detail.id}>
            <Section id={detail.id} className="scroll-mt-20 px-5 sm:px-8">
              <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-14">
                <div className={reversed ? "lg:order-2 lg:col-span-5" : "lg:col-span-5"}>
                  <div className="flex items-center gap-3">
                    <span className="label-mono text-accent">{detail.index}</span>
                    <span aria-hidden className="h-px w-8 bg-line-strong" />
                    <span className="label-mono">Module</span>
                  </div>
                  <h2 className="mt-4 font-display text-3xl font-medium tracking-tight">
                    {detail.title}
                  </h2>
                  <p className="mt-3 text-sm font-medium text-ink">{detail.lead}</p>
                  <p className="mt-4 text-sm leading-relaxed text-ink-soft">{detail.body}</p>

                  <ul className="mt-6 space-y-3 border-t border-line pt-5">
                    {detail.bullets.map((bullet) => (
                      <li key={bullet.text} className="flex gap-3">
                        <bullet.icon
                          className="mt-0.5 size-3.5 shrink-0 text-ink-soft"
                          strokeWidth={1.5}
                        />
                        <span className="text-sm leading-relaxed text-ink-soft">
                          {bullet.text}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className={reversed ? "lg:order-1 lg:col-span-7" : "lg:col-span-7"}>
                  {preview}
                </div>
              </div>
            </Section>
          </Container>
        );
      })}

      <Container>
        <Section id="guardrails" className="scroll-mt-20 px-5 sm:px-8">
          <SectionHead
            index="07"
            eyebrow="Guardrails"
            title="The parts you should not have to think about."
            description="Security and reliability are product features. These are enforced in the server layer, not by hiding interface controls."
          />
          <div className="mt-10 grid border-l border-t border-line sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                title: "Tenant isolation",
                body: "Every business-owned query is scoped to a workspace resolved from the session. A workspace id from the browser is never trusted on its own.",
              },
              {
                title: "Capability-based roles",
                body: "Owner, admin, manager, agent and viewer map to explicit capabilities. Server actions check the capability before touching data.",
              },
              {
                title: "Encrypted credentials",
                body: "Meta tokens are sealed with AES-256-GCM, versioned for key rotation, and never included in client payloads or logs.",
              },
              {
                title: "Validated input",
                body: "Every mutation parses its input with a shared schema. Failures return field-level errors instead of throwing opaque exceptions.",
              },
              {
                title: "Idempotent external events",
                body: "Webhook events are deduplicated by provider event id. Publishing and automation jobs carry idempotency keys.",
              },
              {
                title: "Audit trail",
                body: "Workspace creation, member changes, publishing attempts and automation runs are recorded with actor and timestamp.",
              },
            ].map((item, index) => (
              <div key={item.title} className="border-b border-r border-line bg-surface p-5">
                <span className="label-mono">{String(index + 1).padStart(2, "0")}</span>
                <h3 className="mt-6 text-sm font-medium text-ink">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{item.body}</p>
              </div>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Badge tone="outline">Security model</Badge>
            <ArrowLink href="/legal/security">Read the security overview</ArrowLink>
          </div>
        </Section>
      </Container>

      <CtaBand />
    </>
  );
}

/** Compact structural preview for modules that are still interface-first. */
function FeatureGrid({ module }: { module: string }) {
  return (
    <div className="border border-line-strong bg-surface">
      <div className="flex items-center justify-between border-b border-line bg-surface-muted px-3 py-2">
        <span className="label-mono-strong">{module}</span>
        <span className="label-mono">Interface preview</span>
      </div>
      <div className="grid grid-cols-2 divide-x divide-line">
        <div className="space-y-2 p-3">
          {["Record", "Owner", "Stage", "Source"].map((label) => (
            <div key={label} className="border border-line bg-surface-muted px-2.5 py-2">
              <p className="font-mono text-[9px] uppercase tracking-wider text-ink-faint">
                {label}
              </p>
              <div className="mt-1.5 h-2 w-2/3 bg-line" />
            </div>
          ))}
        </div>
        <div className="space-y-2 p-3">
          <div className="flex items-center gap-2 border border-line px-2.5 py-2">
            <span className="size-1.5 bg-success" />
            <span className="font-mono text-[10px] uppercase tracking-wider text-ink-soft">
              Connected
            </span>
          </div>
          {["Activity", "Notes", "History"].map((label) => (
            <div key={label} className="border border-line px-2.5 py-2">
              <p className="font-mono text-[9px] uppercase tracking-wider text-ink-faint">
                {label}
              </p>
              <div className="mt-2 space-y-1">
                <div className="h-1.5 w-full bg-line" />
                <div className="h-1.5 w-4/5 bg-line" />
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="flex items-center justify-between border-t border-line bg-surface-muted px-3 py-2">
        <span className="label-mono">Shared workspace record</span>
        <Check className="size-3 text-success" strokeWidth={2} />
      </div>
    </div>
  );
}
