import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, ArrowRight, Check, ExternalLink, Info } from "lucide-react";
import { Container, Eyebrow, Section, SectionHead } from "@/components/marketing/section";
import { CtaBand } from "@/components/marketing/cta-band";
import { PlatformMark } from "@/components/ui/platform-mark";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PLATFORM_CAPABILITIES, PLAN_MATRIX } from "@/config/site";

export const metadata: Metadata = {
  title: "Platforms",
  description:
    "How VERSZ connects to Instagram, Facebook Pages and the WhatsApp Business Platform — including the limits we do not hide.",
};

const PLATFORMS = [
  {
    id: "instagram",
    platform: "instagram" as const,
    name: "Instagram",
    account: "Business or Creator account linked to a Facebook Page",
    permissions: ["instagram_basic", "instagram_content_publish", "instagram_manage_messages", "pages_show_list"],
    supports: [
      "Single image feed posts",
      "Carousels up to ten items",
      "Reels and video posts",
      "Direct messages and comment replies",
    ],
    limits: [
      "Publishing volume is capped by Meta per rolling 24-hour window.",
      "Feed images must meet Meta's format and aspect-ratio rules; the publisher validates before sending.",
      "Personal Instagram accounts cannot be connected through the official API.",
    ],
  },
  {
    id: "facebook",
    platform: "facebook" as const,
    name: "Facebook",
    account: "Facebook Page with a user who can grant Page permissions",
    permissions: ["pages_show_list", "pages_manage_posts", "pages_read_engagement", "pages_messaging"],
    supports: [
      "Page text, link and photo posts",
      "Video posts and Reels where the Page supports them",
      "Messenger conversations",
      "Comment monitoring and replies",
    ],
    limits: [
      "Publishing acts as the Page, using a Page access token — not a personal profile.",
      "Messaging is subject to Meta's Messenger policy and response windows.",
      "Some Page roles and permission combinations cannot publish; diagnostics explain the gap.",
    ],
  },
  {
    id: "whatsapp",
    platform: "whatsapp" as const,
    name: "WhatsApp",
    account: "WhatsApp Business Account with a verified phone number",
    permissions: ["whatsapp_business_messaging", "whatsapp_business_management"],
    supports: [
      "Customer service replies inside the 24-hour window",
      "Approved template messages outside the window",
      "Media messages within platform limits",
      "Delivery and read status callbacks",
    ],
    limits: [
      "Free-form replies are only allowed for 24 hours after the customer's last message.",
      "Outside that window, only pre-approved templates can be sent.",
      "Template approval is controlled by Meta and can take time; VERSZ surfaces the status.",
    ],
  },
] as const;



export default function PlatformsPage() {
  return (
    <>
      <Container>
        <div className="border-b border-line px-5 py-14 sm:px-8 lg:py-20">
          <Eyebrow index="Platforms">Official APIs only</Eyebrow>
          <h1 className="mt-5 max-w-4xl text-display font-medium text-balance">
            Built on the official APIs. Honest about the edges.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-ink-soft text-pretty">
            Instagram, Facebook and WhatsApp look similar from the outside and behave very
            differently underneath. VERSZ implements each platform as its own adapter, with
            its own validation, permissions and failure modes.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <Badge tone="ink">Meta Graph API</Badge>
            <Badge tone="outline">WhatsApp Cloud API</Badge>
            <Badge tone="outline">No browser automation</Badge>
            <Badge tone="outline">No scraped sessions</Badge>
          </div>
        </div>
      </Container>

      {PLATFORMS.map((platform) => (
        <Container key={platform.id}>
          <Section id={platform.id} className="scroll-mt-20 px-5 sm:px-8">
            <div className="grid gap-8 lg:grid-cols-12 lg:gap-14">
              <div className="lg:col-span-4">
                <div className="flex items-center gap-3">
                  <PlatformMark platform={platform.platform} />
                  <span className="label-mono">{platform.name}</span>
                </div>
                <h2 className="mt-4 font-display text-2xl font-medium tracking-tight">
                  {platform.name}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{platform.account}</p>
                <div className="mt-5 border-t border-line pt-4">
                  <p className="label-mono">OAuth scopes</p>
                  <ul className="mt-2 flex flex-wrap gap-1.5">
                    {platform.permissions.map((permission) => (
                      <li
                        key={permission}
                        className="border border-line bg-canvas-deep px-1.5 py-0.5 font-mono text-[10px] text-ink-soft"
                      >
                        {permission}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="grid gap-6 sm:grid-cols-2 lg:col-span-8">
                <div className="border border-line bg-surface">
                  <div className="border-b border-line px-4 py-2.5">
                    <p className="label-mono-strong">Supported in VERSZ</p>
                  </div>
                  <ul className="space-y-2.5 p-4">
                    {platform.supports.map((item) => (
                      <li key={item} className="flex gap-2 text-sm leading-relaxed text-ink-soft">
                        <Check className="mt-0.5 size-3.5 shrink-0 text-success" strokeWidth={2} />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="border border-line bg-surface">
                  <div className="border-b border-line px-4 py-2.5">
                    <p className="label-mono-strong">Platform constraints</p>
                  </div>
                  <ul className="space-y-2.5 p-4">
                    {platform.limits.map((item) => (
                      <li key={item} className="flex gap-2 text-sm leading-relaxed text-ink-soft">
                        <AlertTriangle
                          className="mt-0.5 size-3.5 shrink-0 text-warning"
                          strokeWidth={1.5}
                        />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </Section>
        </Container>
      ))}

      <Container>
        <Section className="px-5 sm:px-8">
          <SectionHead
            index="04"
            eyebrow="Capability matrix"
            title="The same intent does not mean the same feature."
            description="VERSZ adapts each post to the platform instead of pretending a single format works everywhere."
          />
          <div className="mt-8 overflow-x-auto border border-line bg-surface">
            <table className="w-full min-w-[720px] border-collapse text-sm">
              <thead>
                <tr className="border-b border-line-strong">
                  <th className="label-mono px-4 py-3 text-left font-normal">Capability</th>
                  <th className="label-mono px-4 py-3 text-left font-normal">Instagram</th>
                  <th className="label-mono px-4 py-3 text-left font-normal">Facebook</th>
                  <th className="label-mono px-4 py-3 text-left font-normal">WhatsApp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {PLATFORM_CAPABILITIES.map((row) => (
                  <tr key={row.capability} className="hover:bg-canvas/60">
                    <th scope="row" className="px-4 py-3 text-left text-xs font-medium text-ink">
                      {row.capability}
                    </th>
                    <td className="px-4 py-3 text-xs text-ink-soft">{row.instagram}</td>
                    <td className="px-4 py-3 text-xs text-ink-soft">{row.facebook}</td>
                    <td className="px-4 py-3 text-xs text-ink-soft">{row.whatsapp}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-faint">
            Capabilities depend on Meta app review, account type and current platform policy.
          </p>
        </Section>
      </Container>

      <Container>
        <Section className="px-5 sm:px-8">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <Eyebrow index="05">Setup</Eyebrow>
              <h2 className="mt-4 font-display text-2xl font-medium tracking-tight">
                What you need before connecting.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-ink-soft">
                Connecting a real account requires a Meta developer app and the permissions
                above. During early access, the Connections screen tells you exactly which
                server credentials are missing instead of pretending a connection exists.
              </p>
              <div className="mt-5">
                <Button asChild variant="outline">
                  <Link href="/contact">
                    Request onboarding help <ArrowRight className="size-4" />
                  </Link>
                </Button>
              </div>
            </div>
            <div className="space-y-4 lg:col-span-7">
              <div className="flex gap-3 border border-line bg-surface p-4">
                <Info className="mt-0.5 size-4 shrink-0 text-ink-soft" strokeWidth={1.5} />
                <div>
                  <p className="text-sm font-medium text-ink">Meta app review</p>
                  <p className="mt-1 text-sm leading-relaxed text-ink-soft">
                    Production access to messaging and publishing permissions requires
                    Meta&apos;s review. Development-mode apps work with accounts that hold a role
                    on the app.
                  </p>
                </div>
              </div>
              <div className="flex gap-3 border border-line bg-surface p-4">
                <Info className="mt-0.5 size-4 shrink-0 text-ink-soft" strokeWidth={1.5} />
                <div>
                  <p className="text-sm font-medium text-ink">Webhook verification</p>
                  <p className="mt-1 text-sm leading-relaxed text-ink-soft">
                    Incoming messages and delivery receipts require a verified webhook
                    endpoint with signature validation and event deduplication.
                  </p>
                </div>
              </div>
              <div className="flex gap-3 border border-line bg-surface p-4">
                <ExternalLink className="mt-0.5 size-4 shrink-0 text-ink-soft" strokeWidth={1.5} />
                <div>
                  <p className="text-sm font-medium text-ink">Business verification</p>
                  <p className="mt-1 text-sm leading-relaxed text-ink-soft">
                    WhatsApp Business messaging requires a verified Meta business portfolio
                    and an approved display name.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Section>
      </Container>

      <Container>
        <Section className="px-5 sm:px-8">
          <SectionHead
            index="06"
            eyebrow="Plan limits"
            title="What each plan includes."
            action={
              <Button asChild variant="outline" size="sm">
                <Link href="/pricing">Full pricing</Link>
              </Button>
            }
          />
          <div className="mt-8 overflow-x-auto border border-line bg-surface">
            <table className="w-full min-w-[640px] border-collapse text-sm">
              <thead>
                <tr className="border-b border-line-strong">
                  <th className="label-mono px-4 py-3 text-left font-normal">Limit</th>
                  <th className="label-mono px-4 py-3 text-left font-normal">Free</th>
                  <th className="label-mono px-4 py-3 text-left font-normal">Studio</th>
                  <th className="label-mono px-4 py-3 text-left font-normal">Scale</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {PLAN_MATRIX.map((row) => (
                  <tr key={row.label} className="hover:bg-canvas/60">
                    <th scope="row" className="px-4 py-2.5 text-left text-xs font-medium text-ink">
                      {row.label}
                    </th>
                    <td className="px-4 py-2.5 text-xs text-ink-soft">{row.free}</td>
                    <td className="px-4 py-2.5 text-xs text-ink-soft">{row.studio}</td>
                    <td className="px-4 py-2.5 text-xs text-ink-soft">{row.scale}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
      </Container>

      <CtaBand />
    </>
  );
}
