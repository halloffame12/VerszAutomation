import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Boxes,
  Clock3,
  Lock,
  Route,
  ShieldCheck,
  Workflow,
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
import { PlanCard } from "@/components/marketing/plan-card";
import { FaqList } from "@/components/marketing/faq-list";
import { CtaBand } from "@/components/marketing/cta-band";
import { Button } from "@/components/ui/button";
import { PlatformMark } from "@/components/ui/platform-mark";
import { FAQS, MODULES, PLANS } from "@/config/site";

export const metadata: Metadata = {
  title: "VERSZ — Your business. Connected. Automated.",
  description:
    "One workspace for Instagram, Facebook and WhatsApp: publishing, conversations, automations, CRM and analytics.",
};

const CHANNELS = [
  {
    platform: "instagram" as const,
    title: "Instagram",
    copy: "Publish posts, carousels and Reels. Handle DMs and comments without leaving the queue.",
    points: ["Business & Creator accounts", "Media validation before send"],
  },
  {
    platform: "facebook" as const,
    title: "Facebook",
    copy: "Run Page content and Messenger conversations with the same team and the same rules.",
    points: ["Page posts, photos, video", "Messenger threads"],
  },
  {
    platform: "whatsapp" as const,
    title: "WhatsApp",
    copy: "Answer customers in the service window and send approved templates when it closes.",
    points: ["Cloud API messaging", "Template-aware composer"],
  },
];

const FRICTION = [
  {
    title: "Five tabs, one customer",
    body: "A DM on Instagram, a question in Messenger and a WhatsApp follow-up are the same person. Your team should not have to stitch that together.",
  },
  {
    title: "Publishing that fails quietly",
    body: "Every platform has different media rules. VERSZ validates dimensions, formats and limits before a job reaches Meta, then records the response.",
  },
  {
    title: "Automation nobody can audit",
    body: "Workflows are only useful if you can see what ran, what failed and why. Every execution has a log, a retry budget and a loop guard.",
  },
  {
    title: "Dashboards that invent numbers",
    body: "If Meta does not report a metric, VERSZ shows it as unavailable. No estimated reach, no decorative charts, no fabricated growth.",
  },
];

const STEPS = [
  {
    index: "01",
    title: "Create your workspace",
    body: "Name the business, set the timezone and invite the people who answer customers. Roles are enforced on the server, not by hiding buttons.",
  },
  {
    index: "02",
    title: "Connect your accounts",
    body: "Authorise Instagram, Facebook and WhatsApp through Meta OAuth. Credentials are encrypted at rest and never reach the browser.",
  },
  {
    index: "03",
    title: "Operate from one queue",
    body: "Publish, reply, assign, tag and automate. Start with the inbox and publisher; add workflows when the manual process is clear.",
  },
];

export default function HomePage() {
  return (
    <>
      {/* ---------------------------------------------------------------- */}
      {/* Hero                                                             */}
      {/* ---------------------------------------------------------------- */}
      <div className="mx-auto w-full max-w-[1440px] border-x border-line">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-line px-5 py-2.5 sm:px-8">
          <span className="label-mono-strong">Unified business automation</span>
          <span aria-hidden className="hidden h-3 w-px bg-line-strong sm:block" />
          {CHANNELS.map((channel) => (
            <span key={channel.platform} className="flex items-center gap-1.5">
              <PlatformMark platform={channel.platform} />
              <span className="label-mono">{channel.title}</span>
            </span>
          ))}
          <span className="label-mono ml-auto hidden md:block">Official Meta APIs</span>
        </div>

        <div className="grid lg:grid-cols-12">
          <div className="border-b border-line px-5 py-14 sm:px-8 lg:col-span-7 lg:border-b-0 lg:border-r lg:py-24 lg:pr-12">
            <Eyebrow index="01">The operating workspace</Eyebrow>

            <h1 className="mt-6 font-display text-display font-medium text-balance">
              Your business.
              <br />
              Connected.
              <br />
              <span className="text-accent">Automated.</span>
            </h1>

            <p className="mt-7 max-w-xl text-base leading-relaxed text-ink-soft text-pretty sm:text-lg">
              Manage conversations, content and customer workflows across Instagram,
              Facebook and WhatsApp from one intelligent workspace. Built for teams that
              answer customers for a living.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/signup">
                  Start free
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/features">See how it works</Link>
              </Button>
            </div>

            <dl className="mt-12 grid max-w-xl grid-cols-1 border-t border-line sm:grid-cols-3 sm:divide-x sm:divide-line">
              {[
                {
                  icon: Boxes,
                  title: "Multi-workspace",
                  body: "One login, many businesses",
                },
                {
                  icon: Lock,
                  title: "Encrypted tokens",
                  body: "AES-256-GCM at rest",
                },
                {
                  icon: BadgeCheck,
                  title: "Honest data",
                  body: "Unavailable stays unavailable",
                },
              ].map((item) => (
                <div key={item.title} className="flex gap-2.5 border-b border-line py-3 sm:border-b-0 sm:px-4 sm:first:pl-0">
                  <item.icon className="mt-0.5 size-3.5 shrink-0 text-ink-soft" strokeWidth={1.5} />
                  <div>
                    <dt className="text-xs font-medium text-ink">{item.title}</dt>
                    <dd className="mt-0.5 font-mono text-[10px] leading-4 text-ink-faint">
                      {item.body}
                    </dd>
                  </div>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative flex flex-col justify-center bg-canvas-deep/50 px-5 py-10 sm:px-8 lg:col-span-5 lg:py-16">
            <div className="bg-grid pointer-events-none absolute inset-0 opacity-40" aria-hidden />
            <div className="relative">
              <InboxPreview />
              <div className="mt-3 flex items-center justify-between gap-4">
                <span className="label-mono">Fig. 01 — One queue, three channels</span>
                <span aria-hidden className="label-mono">
                  →
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ---------------------------------------------------------------- */}
      {/* Channels                                                         */}
      {/* ---------------------------------------------------------------- */}
      <div className="mx-auto w-full max-w-[1440px] border-x border-line">
        <div className="grid divide-y divide-line md:grid-cols-3 md:divide-x md:divide-y-0">
          {CHANNELS.map((channel) => (
            <div key={channel.platform} className="px-5 py-8 sm:px-8">
              <div className="flex items-center justify-between gap-3">
                <PlatformMark platform={channel.platform} withLabel />
                <span className="label-mono">Channel</span>
              </div>
              <h2 className="mt-4 font-display text-lg font-medium tracking-tight">
                {channel.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{channel.copy}</p>
              <ul className="mt-4 space-y-1.5 border-t border-line pt-3">
                {channel.points.map((point) => (
                  <li key={point} className="flex items-center gap-2 text-xs text-ink-soft">
                    <span aria-hidden className="size-1 bg-ink-faint" />
                    {point}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* ---------------------------------------------------------------- */}
      {/* Fragmentation                                                    */}
      {/* ---------------------------------------------------------------- */}
      <Container>
        <Section className="px-5 sm:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <Eyebrow index="02">Why VERSZ exists</Eyebrow>
              <h2 className="mt-4 text-headline font-medium text-balance">
                Social tools post. Businesses need to operate.
              </h2>
              <p className="mt-5 max-w-md text-sm leading-relaxed text-ink-soft">
                A scheduler can queue a caption. It cannot answer a reservation request,
                qualify a lead, hand it to a colleague and prove what happened afterwards.
                VERSZ is built around the work between the post and the customer.
              </p>
              <div className="mt-6">
                <ArrowLink href="/about">Why we built it this way</ArrowLink>
              </div>
            </div>

            <ol className="divide-y divide-line border-y border-line lg:col-span-7">
              {FRICTION.map((item, index) => (
                <li key={item.title} className="grid gap-2 py-5 sm:grid-cols-[3rem_1fr] sm:gap-5">
                  <span className="font-mono text-2xs text-ink-faint">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3 className="text-sm font-medium text-ink">{item.title}</h3>
                    <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-ink-soft">
                      {item.body}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </Section>
      </Container>

      {/* ---------------------------------------------------------------- */}
      {/* Modules                                                          */}
      {/* ---------------------------------------------------------------- */}
      <Container>
        <Section className="px-5 sm:px-8">
          <SectionHead
            index="03"
            eyebrow="The platform"
            title="Six modules. One operating record."
            description="Each module is independently useful and shares the same workspace, permissions and customer record. Nothing is a disconnected tab."
            action={<ArrowLink href="/features">Explore all features</ArrowLink>}
          />

          <div className="mt-10 grid border-l border-t border-line sm:grid-cols-2 lg:grid-cols-3">
            {MODULES.map((module) => (
              <Link
                key={module.key}
                href={`/features#${module.key}`}
                className="group flex flex-col border-b border-r border-line bg-surface p-5 transition-colors hover:bg-canvas-deep/60"
              >
                <div className="flex items-start justify-between">
                  <span className="label-mono">{module.index}</span>
                  <ArrowRight
                    className="size-3.5 text-ink-faint transition-transform group-hover:translate-x-0.5 group-hover:text-ink"
                    strokeWidth={1.5}
                  />
                </div>
                <h3 className="mt-8 font-display text-base font-medium tracking-tight">
                  {module.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                  {module.description}
                </p>
              </Link>
            ))}
          </div>
        </Section>
      </Container>

      {/* ---------------------------------------------------------------- */}
      {/* Inbox spotlight                                                  */}
      {/* ---------------------------------------------------------------- */}
      <Container>
        <Section id="inbox" className="px-5 sm:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-5">
              <Eyebrow index="04">Unified inbox</Eyebrow>
              <h2 className="mt-4 text-headline font-medium text-balance">
                One queue for every conversation.
              </h2>
              <p className="mt-5 text-sm leading-relaxed text-ink-soft">
                Instagram DMs, Messenger threads and WhatsApp chats arrive in the same
                inbox with the customer context attached. Assign an owner, leave an
                internal note, and let AI draft a reply that a human approves.
              </p>
              <ul className="mt-6 space-y-3 border-t border-line pt-5">
                {[
                  {
                    icon: Route,
                    title: "Assignment and status",
                    body: "Route to the right person. Open, pending, resolved, snoozed.",
                  },
                  {
                    icon: ShieldCheck,
                    title: "Platform rules enforced",
                    body: "WhatsApp service windows and template requirements are handled in the composer.",
                  },
                  {
                    icon: Workflow,
                    title: "Conversation to CRM",
                    body: "Create a contact or lead from a thread without retyping anything.",
                  },
                ].map((item) => (
                  <li key={item.title} className="flex gap-3">
                    <item.icon className="mt-0.5 size-4 shrink-0 text-ink-soft" strokeWidth={1.5} />
                    <div>
                      <p className="text-sm font-medium text-ink">{item.title}</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-ink-soft">{item.body}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            <div className="lg:col-span-7">
              <InboxPreview />
            </div>
          </div>
        </Section>
      </Container>

      {/* ---------------------------------------------------------------- */}
      {/* Publisher spotlight                                              */}
      {/* ---------------------------------------------------------------- */}
      <Container>
        <Section id="publisher" className="px-5 sm:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="lg:order-2 lg:col-span-5">
              <Eyebrow index="05">Publisher</Eyebrow>
              <h2 className="mt-4 text-headline font-medium text-balance">
                Compose once. Respect every platform.
              </h2>
              <p className="mt-5 text-sm leading-relaxed text-ink-soft">
                Instagram, Facebook and WhatsApp are not interchangeable. VERSZ keeps one
                post record with platform-specific variants, validates media before
                submission, and records each attempt against the real API response.
              </p>
              <ul className="mt-6 grid gap-2 border-t border-line pt-5 sm:grid-cols-2">
                {[
                  "Drafts and approvals",
                  "Carousels and Reels",
                  "Scheduled publishing",
                  "Retry with attempt history",
                  "Media dimension checks",
                  "Per-account previews",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2 text-xs text-ink-soft">
                    <span aria-hidden className="size-1 bg-accent" />
                    {item}
                  </li>
                ))}
              </ul>
              <div className="mt-6">
                <ArrowLink href="/features#publisher">Publishing details</ArrowLink>
              </div>
            </div>
            <div className="lg:order-1 lg:col-span-7">
              <PublishingPreview />
            </div>
          </div>
        </Section>
      </Container>

      {/* ---------------------------------------------------------------- */}
      {/* Automation spotlight                                             */}
      {/* ---------------------------------------------------------------- */}
      <Container>
        <Section id="automation" className="px-5 sm:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-5">
              <Eyebrow index="06">Automation engine</Eyebrow>
              <h2 className="mt-4 text-headline font-medium text-balance">
                Automate the repeatable. Keep the judgement.
              </h2>
              <p className="mt-5 text-sm leading-relaxed text-ink-soft">
                Triggers, conditions and actions are real execution primitives, not
                decorative nodes. Every run is idempotent, depth-limited and logged, so a
                workflow that misbehaves can be paused and understood.
              </p>
              <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-line pt-5">
                {[
                  { term: "Triggers", detail: "Messages, comments, leads, schedules" },
                  { term: "Conditions", detail: "Keywords, tags, hours, platform" },
                  { term: "Actions", detail: "Reply, assign, tag, create lead, wait" },
                  { term: "Safety", detail: "Idempotency, retries, loop guard" },
                ].map((item) => (
                  <div key={item.term}>
                    <dt className="label-mono-strong">{item.term}</dt>
                    <dd className="mt-1 text-xs leading-relaxed text-ink-soft">{item.detail}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="lg:col-span-7">
              <AutomationPreview />
            </div>
          </div>
        </Section>
      </Container>

      {/* ---------------------------------------------------------------- */}
      {/* AI + Analytics                                                   */}
      {/* ---------------------------------------------------------------- */}
      <Container>
        <Section className="px-5 sm:px-8">
          <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
            <div>
              <Eyebrow index="07">AI Studio</Eyebrow>
              <h2 className="mt-4 font-display text-2xl font-medium tracking-tight">
                Assistance with an approval step.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-ink-soft">
                Generate captions, hashtag sets, reply drafts and conversation summaries.
                Every action is scoped to the workspace, counted against a usage limit and
                held for human approval before it reaches a customer.
              </p>
              <div className="mt-6 border border-line bg-surface">
                <div className="flex items-center justify-between border-b border-line px-3 py-2">
                  <span className="label-mono">Draft reply</span>
                  <span className="border border-warning/30 bg-warning-soft px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-warning">
                    Needs approval
                  </span>
                </div>
                <p className="px-3 py-3 text-xs leading-relaxed text-ink-soft">
                  “Thanks for reaching out — we have a table at 7:30pm on Friday. I can hold
                  it for you until tomorrow midday. Would you like me to confirm?”
                </p>
                <div className="flex items-center justify-between border-t border-line bg-surface-muted px-3 py-2">
                  <span className="font-mono text-[10px] text-ink-faint">
                    Gemini · workspace limit 82/100
                  </span>
                  <span className="label-mono">Human sends</span>
                </div>
              </div>
            </div>

            <div>
              <Eyebrow index="08">Analytics</Eyebrow>
              <h2 className="mt-4 font-display text-2xl font-medium tracking-tight">
                Reporting that admits what it does not know.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-ink-soft">
                Reach, impressions, follower growth and response time are collected from
                connected accounts and stored as snapshots. When a platform does not report
                a metric, the interface says so instead of drawing a line.
              </p>
              <div className="mt-6">
                <ReportPreview />
              </div>
            </div>
          </div>
        </Section>
      </Container>

      {/* ---------------------------------------------------------------- */}
      {/* How it works                                                     */}
      {/* ---------------------------------------------------------------- */}
      <Container>
        <Section className="px-5 sm:px-8">
          <SectionHead
            index="09"
            eyebrow="How it works"
            title="From signup to a working queue in three steps."
          />
          <div className="mt-10 grid border-l border-t border-line md:grid-cols-3">
            {STEPS.map((step) => (
              <div key={step.index} className="border-b border-r border-line bg-surface p-6">
                <span className="font-display text-3xl tracking-tight text-line-strong">
                  {step.index}
                </span>
                <h3 className="mt-6 text-sm font-medium text-ink">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{step.body}</p>
              </div>
            ))}
          </div>
          <div className="mt-6 flex items-center gap-2 text-xs text-ink-soft">
            <Clock3 className="size-3.5" strokeWidth={1.5} />
            <span>
              Connection requires a Meta app with the relevant permissions and, for
              production use, Meta app review.
            </span>
          </div>
        </Section>
      </Container>

      {/* ---------------------------------------------------------------- */}
      {/* Pricing                                                          */}
      {/* ---------------------------------------------------------------- */}
      <Container>
        <Section id="pricing" className="px-5 sm:px-8">
          <SectionHead
            index="10"
            eyebrow="Pricing"
            title="Start free. Pay when the operation grows."
            description="Early access workspaces run on the Free plan with no card. Paid tiers are published for planning and open inside the app when billing is enabled."
            action={<ArrowLink href="/pricing">Compare plans</ArrowLink>}
          />
          <div className="mt-10 grid gap-4 lg:grid-cols-3">
            {PLANS.map((plan) => (
              <PlanCard key={plan.key} plan={plan} compact />
            ))}
          </div>
          <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-faint">
            Prices in USD. Billing is not enabled during early access.
          </p>
        </Section>
      </Container>

      {/* ---------------------------------------------------------------- */}
      {/* FAQ                                                              */}
      {/* ---------------------------------------------------------------- */}
      <Container>
        <Section className="px-5 sm:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-4">
              <Eyebrow index="11">Questions</Eyebrow>
              <h2 className="mt-4 font-display text-2xl font-medium tracking-tight">
                The details that matter before you connect an account.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-ink-soft">
                Still unclear on something? Write to us and a person will answer.
              </p>
              <div className="mt-5">
                <ArrowLink href="/contact">Contact the team</ArrowLink>
              </div>
            </div>
            <div className="lg:col-span-8">
              <FaqList items={FAQS} />
            </div>
          </div>
        </Section>
      </Container>

      <CtaBand />
    </>
  );
}
