import Link from "next/link";
import { Check } from "lucide-react";
import type { Plan } from "@/config/site";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function PlanCard({ plan, compact = false }: { plan: Plan; compact?: boolean }) {
  return (
    <div
      className={cn(
        "relative flex flex-col border border-line bg-surface",
        plan.featured && "border-ink",
      )}
    >
      {plan.featured ? (
        <div className="absolute inset-x-0 top-0 h-0.5 bg-accent" aria-hidden />
      ) : null}

      <div className="border-b border-line px-5 py-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-display text-base font-medium tracking-tight">{plan.name}</h3>
          {plan.availability === "opening-soon" ? (
            <span className="border border-line-strong px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-ink-soft">
              Opening soon
            </span>
          ) : (
            <span className="border border-success/30 bg-success-soft px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-success">
              Available
            </span>
          )}
        </div>
        <div className="mt-3 flex items-baseline gap-1.5">
          <span className="font-display text-3xl tracking-tight">{plan.price}</span>
          <span className="font-mono text-2xs uppercase tracking-wider text-ink-soft">
            {plan.cadence}
          </span>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-ink-soft">{plan.summary}</p>
      </div>

      <div className="grid grid-cols-3 divide-x divide-line border-b border-line">
        {[
          { label: "Workspaces", value: plan.workspaces },
          { label: "Seats", value: plan.seats },
          { label: "Accounts", value: plan.accounts },
        ].map((item) => (
          <div key={item.label} className="px-3 py-2.5">
            <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-ink-faint">
              {item.label}
            </p>
            <p className="mt-1 text-2xs leading-4 text-ink">{item.value}</p>
          </div>
        ))}
      </div>

      <ul className={cn("flex-1 space-y-2.5 px-5 py-4", compact && "py-3")}>
        {plan.features.map((feature) => (
          <li key={feature} className="flex gap-2 text-xs leading-relaxed text-ink-soft">
            <Check className="mt-0.5 size-3 shrink-0 text-ink" strokeWidth={2} />
            <span>{feature}</span>
          </li>
        ))}
      </ul>

      <div className="border-t border-line p-4">
        <Button
          asChild
          variant={plan.featured ? "primary" : "outline"}
          className="w-full"
          size="md"
        >
          <Link href={plan.availability === "available" ? "/signup" : "/contact"}>
            {plan.cta}
          </Link>
        </Button>
      </div>
    </div>
  );
}
