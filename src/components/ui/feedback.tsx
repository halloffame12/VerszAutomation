import { cn } from "@/lib/utils";
import { Inbox } from "lucide-react";

export function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      aria-hidden
      className={cn("animate-pulse-soft bg-canvas-deep", className)}
      {...props}
    />
  );
}

export function EmptyState({
  title,
  description,
  action,
  icon,
  className,
  compact,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
  className?: string;
  compact?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center border border-dashed border-line-strong bg-surface-muted text-center",
        compact ? "gap-2 px-4 py-8" : "gap-3 px-6 py-14",
        className,
      )}
    >
      <div
        className={cn(
          "flex items-center justify-center border border-line-strong bg-surface text-ink-soft",
          compact ? "size-8" : "size-10",
        )}
      >
        {icon ?? <Inbox className="size-4" strokeWidth={1.5} />}
      </div>
      <div className="max-w-sm space-y-1.5">
        <p className="font-display text-sm font-medium tracking-tight text-ink">{title}</p>
        {description ? (
          <p className="text-xs leading-relaxed text-ink-soft">{description}</p>
        ) : null}
      </div>
      {action ? <div className="pt-1">{action}</div> : null}
    </div>
  );
}

export function Metric({
  label,
  value,
  suffix,
  note,
  unavailable,
  className,
}: {
  label: string;
  value: string | number | null;
  suffix?: string;
  note?: string;
  unavailable?: boolean;
  className?: string;
}) {
  const isEmpty = value === null || value === undefined || unavailable;
  return (
    <div className={cn("px-4 py-3.5", className)}>
      <p className="label-mono">{label}</p>
      <div className="mt-1.5 flex items-baseline gap-1.5">
        <span
          className={cn(
            "font-display text-2xl leading-none tracking-tight tabular",
            isEmpty ? "text-ink-faint" : "text-ink",
          )}
        >
          {isEmpty ? "—" : value}
        </span>
        {!isEmpty && suffix ? (
          <span className="font-mono text-2xs uppercase tracking-wider text-ink-soft">
            {suffix}
          </span>
        ) : null}
      </div>
      {note ? (
        <p className="mt-1.5 text-2xs leading-4 text-ink-faint">
          {unavailable ? "Not reported by the platform" : note}
        </p>
      ) : null}
    </div>
  );
}
