import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ArrowLink, Container, Eyebrow, Section, SectionHead } from "@/components/marketing/section";
import { CtaBand } from "@/components/marketing/cta-band";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "About",
  description:
    "Why VERSZ exists: a shared operating record for the conversations and content that small businesses run on.",
};

const PRINCIPLES = [
  {
    index: "01",
    title: "The conversation is the system of record",
    body: "A customer's first message is the beginning of a relationship, not a support ticket. Contact, lead, note and conversation should be the same record, not four exports stitched together by hand.",
  },
  {
    index: "02",
    title: "Platform differences are not bugs",
    body: "Instagram, Facebook and WhatsApp were designed for different jobs. A product that hides their rules creates silent failures. We surface the rule and adapt the workflow.",
  },
  {
    index: "03",
    title: "No invented numbers",
    body: "Analytics are only useful if they can be defended. If a platform does not report a metric, the interface says unavailable. We would rather ship an honest gap than a confident lie.",
  },
  {
    index: "04",
    title: "Automation needs an audit trail",
    body: "A workflow that replies to customers is production software. It needs idempotency, limits, retries and a log that explains what happened when it fails.",
  },
  {
    index: "05",
    title: "Design is part of the product",
    body: "Operators stare at this interface for hours. Hierarchy, density and restraint are functional requirements, not decoration. The interface should feel like a tool, not a template.",
  },
];

const ROADMAP = [
  {
    stage: "Stage 1",
    title: "Foundation",
    status: "Shipped",
    tone: "success" as const,
    body: "Design system, marketing site, authentication, workspaces, database schema, migrations, dashboard shell.",
  },
  {
    stage: "Stage 2",
    title: "Core application",
    status: "In progress",
    tone: "warning" as const,
    body: "Connections diagnostics, team management, settings, invitations, audit log.",
  },
  {
    stage: "Stage 3",
    title: "Platform integrations",
    status: "Next",
    tone: "outline" as const,
    body: "Meta OAuth, Instagram and Facebook adapters, WhatsApp Cloud API, webhook ingestion.",
  },
  {
    stage: "Stage 4",
    title: "Business features",
    status: "Planned",
    tone: "outline" as const,
    body: "Publisher, unified inbox, CRM, automation builder and AI Studio.",
  },
  {
    stage: "Stage 5",
    title: "Advanced operations",
    status: "Planned",
    tone: "outline" as const,
    body: "Campaigns, analytics reporting, billing, usage limits and advanced permissions.",
  },
  {
    stage: "Stage 6",
    title: "Production hardening",
    status: "Planned",
    tone: "outline" as const,
    body: "Security testing, integration tests, monitoring, documentation and deployment review.",
  },
];

export default function AboutPage() {
  return (
    <>
      <Container>
        <div className="grid border-b border-line lg:grid-cols-12">
          <div className="border-b border-line px-5 py-14 sm:px-8 lg:col-span-8 lg:border-b-0 lg:border-r lg:py-20 lg:pr-12">
            <Eyebrow index="About">An independent product</Eyebrow>
            <h1 className="mt-5 text-headline font-medium text-balance">
              We are building the operating layer for businesses that live in their inbox.
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-ink-soft text-pretty">
              VERSZ started from a simple observation: the tools small businesses use to
              publish content are disconnected from the tools they use to talk to customers.
              The result is duplicated work, missed messages and reporting that nobody trusts.
            </p>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-soft text-pretty">
              We are building one workspace where the post, the conversation, the lead and
              the automation that connects them share the same permissions and the same
              record. Not a scheduler with a chat tab.
            </p>
          </div>
          <div className="bg-canvas-deep/50 px-5 py-10 sm:px-8 lg:col-span-4 lg:py-16">
            <dl className="space-y-6">
              {[
                { term: "Category", detail: "Unified business automation" },
                { term: "Built for", detail: "Small teams, agencies, multi-brand operators" },
                { term: "Architecture", detail: "Modular monolith, multi-tenant by design" },
                { term: "Platforms", detail: "Instagram, Facebook, WhatsApp" },
                { term: "Independence", detail: "Not affiliated with Meta Platforms" },
              ].map((item) => (
                <div key={item.term} className="border-b border-line pb-4 last:border-0">
                  <dt className="label-mono">{item.term}</dt>
                  <dd className="mt-1.5 text-sm leading-relaxed text-ink">{item.detail}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </Container>

      <Container>
        <Section className="px-5 sm:px-8">
          <SectionHead
            index="02"
            eyebrow="Principles"
            title="Five decisions we keep returning to."
            description="These are constraints, not slogans. They decide what we build and what we refuse to fake."
          />
          <ol className="mt-10 divide-y divide-line border-y border-line">
            {PRINCIPLES.map((principle) => (
              <li key={principle.index} className="grid gap-2 py-6 sm:grid-cols-[4rem_1fr] sm:gap-8">
                <span className="font-display text-xl text-line-strong">{principle.index}</span>
                <div>
                  <h3 className="text-base font-medium text-ink">{principle.title}</h3>
                  <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-soft">
                    {principle.body}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </Section>
      </Container>

      <Container>
        <Section className="px-5 sm:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-4">
              <Eyebrow index="03">What we are not</Eyebrow>
              <h2 className="mt-4 font-display text-2xl font-medium tracking-tight">
                Clarity about the boundaries.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-ink-soft">
                We would rather state the limits of the product than imply capabilities we
                have not built or cannot support under Meta&apos;s policies.
              </p>
              <div className="mt-5">
                <ArrowLink href="/platforms">Platform constraints</ArrowLink>
              </div>
            </div>
            <ul className="space-y-3 lg:col-span-8">
              {[
                "We are not a growth-hacking tool. No scraping, no unofficial automation, no purchased followers.",
                "We are not an agency. We build the workspace; your team or your agency operates it.",
                "We are not affiliated with Meta. Instagram, Facebook and WhatsApp are trademarks of Meta Platforms, Inc.",
                "We are not a full ERP. VERSZ covers publishing, conversations, leads, campaigns and the automation between them.",
                "We are not finished. The roadmap below is public on purpose.",
              ].map((item) => (
                <li key={item} className="flex gap-3 border border-line bg-surface px-4 py-3">
                  <span aria-hidden className="mt-2 size-1.5 shrink-0 bg-accent" />
                  <span className="text-sm leading-relaxed text-ink-soft">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </Section>
      </Container>

      <Container>
        <Section className="px-5 sm:px-8">
          <SectionHead
            index="04"
            eyebrow="Roadmap"
            title="Built in stages, not announced in one."
            description="Each stage is completed and validated before the next begins. The status below reflects the current repository, not a marketing calendar."
          />
          <div className="mt-8 grid border-l border-t border-line sm:grid-cols-2 lg:grid-cols-3">
            {ROADMAP.map((item) => (
              <div key={item.stage} className="border-b border-r border-line bg-surface p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="label-mono">{item.stage}</span>
                  <Badge tone={item.tone}>{item.status}</Badge>
                </div>
                <h3 className="mt-6 text-sm font-medium text-ink">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{item.body}</p>
              </div>
            ))}
          </div>
        </Section>
      </Container>

      <Container>
        <Section className="px-5 sm:px-8">
          <div className="flex flex-col items-start justify-between gap-6 border border-line bg-surface p-6 sm:flex-row sm:items-center">
            <div>
              <p className="label-mono">Early access</p>
              <h2 className="mt-2 font-display text-xl font-medium tracking-tight">
                Build the workspace with us.
              </h2>
              <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-ink-soft">
                Create a free workspace, connect nothing, and see the foundation. We are
                looking for operators who will tell us where it breaks.
              </p>
            </div>
            <Button asChild size="lg">
              <Link href="/signup">
                Create a workspace <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
        </Section>
      </Container>

      <CtaBand />
    </>
  );
}
