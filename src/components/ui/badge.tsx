import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-xs border px-1.5 py-0.5 font-mono text-2xs uppercase tracking-[0.12em] leading-4",
  {
    variants: {
      tone: {
        neutral: "border-line-strong bg-canvas-deep text-ink-soft",
        outline: "border-line-strong bg-transparent text-ink-soft",
        ink: "border-ink bg-ink text-canvas",
        accent: "border-accent/40 bg-accent-soft text-accent-strong",
        success: "border-success/30 bg-success-soft text-success",
        warning: "border-warning/30 bg-warning-soft text-warning",
        danger: "border-danger/30 bg-danger-soft text-danger",
      },
    },
    defaultVariants: { tone: "neutral" },
  },
);

export function Badge({
  className,
  tone,
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />;
}

const dotTones: Record<string, string> = {
  neutral: "bg-ink-faint",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
  accent: "bg-accent",
  ink: "bg-ink",
};

export function StatusDot({
  tone = "neutral",
  pulse = false,
  className,
}: {
  tone?: keyof typeof dotTones;
  pulse?: boolean;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-block size-1.5 shrink-0 rounded-full",
        dotTones[tone] ?? dotTones.neutral,
        pulse && "animate-pulse-soft",
        className,
      )}
    />
  );
}

/** Maps a database status string to a consistent badge tone. */
export function statusTone(status: string): VariantProps<typeof badgeVariants>["tone"] {
  switch (status) {
    case "connected":
    case "published":
    case "succeeded":
    case "active":
    case "ready":
    case "accepted":
    case "delivered":
    case "read":
    case "won":
      return "success";
    case "pending":
    case "queued":
    case "scheduled":
    case "running":
    case "publishing":
    case "draft":
    case "new":
      return "warning";
    case "failed":
    case "error":
    case "expired":
    case "revoked":
    case "dead":
    case "lost":
      return "danger";
    case "cancelled":
    case "archived":
    case "skipped":
    case "ignored":
      return "neutral";
    default:
      return "outline";
  }
}
