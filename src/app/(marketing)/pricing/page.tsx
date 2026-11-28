import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Info } from "lucide-react";
import { Container, Eyebrow, Section, SectionHead } from "@/components/marketing/section";
import { PlanCard } from "@/components/marketing/plan-card";
import { FaqList } from "@/components/marketing/faq-list";
import { CtaBand } from "@/components/marketing/cta-band";
import { Button } from "@/components/ui/button";
import { PLAN_MATRIX, PLANS } from "@/config/site";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "VERSZ pricing: start free, then scale seats, workspaces and AI usage. Billing is not enabled during early access.",
};

const PRICING_FAQS = [
  {
    question: "Do I need a card to start?",
    answer:
      "No. Early access workspaces run on the Free plan and billing is not enabled yet. When paid plans open, existing workspaces keep their data and can upgrade inside the app.",
  },
  {
    question: "What counts as a connected account?",
    answer:
      "Each Instagram business account, Facebook Page or WhatsApp phone number you connect counts once. A single brand usually needs one of each, not one per team member.",
  },
  {
    question: "What happens when I hit the AI action limit?",
    answer:
      "AI requests are refused with a clear message and the rest of the workspace keeps working. Nothing is silently downgraded or billed overage without consent.",
  },
  {
    question: "Can I move between plans later?",
    answer:
      "Yes. Plans differ by workspace count, seats, connected accounts, history retention and AI usage. Your content, contacts and conversations stay attached to the workspace.",
  },
  {
    question: "Do you offer agency pricing?",
    answer:
      "Scale is designed for agencies and multi-brand operators. If you manage more than thirty accounts, contact us and we will scope a workspace structure that fits.",
  },
];

export default function PricingPage() {
  return (
    <>
      <Container>
        <div className="border-b border-line px-5 py-14 sm:px-8 lg:py-20">
          <Eyebrow index="Pricing">Simple, published limits</Eyebrow>
          <h1 className="mt-5 max-w-3xl text-display font-medium text-balance">
            Start free. Pay when the operation grows.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-ink-soft text-pretty">
            No per-post charges and no surprise overage. Plans differ by workspace count,
            seats, connected accounts, history and AI usage.
          </p>
        </div>

        <div className="flex items-start gap-3 border-b border-line bg-surface-muted px-5 py-4 sm:px-8">
          <Info className="mt-0.5 size-4 shrink-0 text-ink-soft" strokeWidth={1.5} />
          <p className="max-w-3xl text-sm leading-relaxed text-ink-soft">
            <span className="font-medium text-ink">Billing is not enabled during early access.</span>{" "}
            Every workspace is on the Free plan and no card is required. Studio and Scale are
            published so you can plan; upgrades will open inside the app when billing ships.
          </p>
        </div>

        <div className="grid gap-4 px-5 py-10 sm:px-8 lg:grid-cols-3">
          {PLANS.map((plan) => (
            <PlanCard key={plan.key} plan={plan} />
          ))}
        </div>
      </Container>

      <Container>
        <Section className="px-5 sm:px-8">
          <SectionHead
            index="02"
            eyebrow="Compare"
            title="Every limit, on one page."
            description="Limits are enforced in the server layer. When a limit is reached the interface explains which one, rather than failing without context."
          />

          <div className="mt-8 overflow-x-auto border border-line bg-surface">
            <table className="w-full min-w-[640px] border-collapse text-sm">
              <thead>
                <tr className="border-b border-line-strong">
                  <th className="label-mono px-4 py-3 text-left font-normal">Included</th>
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

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border border-line bg-surface px-4 py-4">
            <div>
              <p className="text-sm font-medium text-ink">Running more than thirty accounts?</p>
              <p className="mt-1 text-xs text-ink-soft">
                We scope agency and multi-brand structures individually.
              </p>
            </div>
            <Button asChild variant="outline">
              <Link href="/contact">
                Contact sales <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
        </Section>
      </Container>

      <Container>
        <Section className="px-5 sm:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-4">
              <Eyebrow index="03">Billing questions</Eyebrow>
              <h2 className="mt-4 font-display text-2xl font-medium tracking-tight">
                What changes when billing opens.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-ink-soft">
                Existing workspaces will not be interrupted. You will see the plan, the
                renewal date and the exact limits in Billing before any charge is made.
              </p>
            </div>
            <div className="lg:col-span-8">
              <FaqList items={PRICING_FAQS} />
            </div>
          </div>
        </Section>
      </Container>

      <CtaBand />
    </>
  );
}
