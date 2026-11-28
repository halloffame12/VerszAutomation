import * as React from "react";
import { cn } from "@/lib/utils";

export function Panel({ className, ...props }: React.ComponentProps<"section">) {
  return <section className={cn("border border-line bg-surface", className)} {...props} />;
}

export function PanelHeader({
  title,
  meta,
  action,
  className,
  as: Heading = "h2",
}: {
  title: React.ReactNode;
  meta?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
  as?: "h2" | "h3" | "h4";
}) {
  return (
    <div
      className={cn(
        "flex min-h-11 flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-2.5",
        className,
      )}
    >
      <div className="flex items-center gap-3">
        <Heading className="label-mono-strong">{title}</Heading>
        {meta ? <span className="label-mono hidden sm:inline">{meta}</span> : null}
      </div>
      {action ? <div className="flex items-center gap-2">{action}</div> : null}
    </div>
  );
}

export function PanelBody({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("p-4", className)} {...props} />;
}

export function PanelFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-3 border-t border-line bg-surface-muted px-4 py-2.5",
        className,
      )}
      {...props}
    />
  );
}

/** Section heading used above panels and page blocks. */
export function SectionHeading({
  index,
  title,
  description,
  action,
  className,
}: {
  index?: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap items-end justify-between gap-4", className)}>
      <div className="min-w-0">
        {index ? <span className="label-mono block">{index}</span> : null}
        <h2 className="mt-1.5 text-lg font-medium tracking-tight text-ink">{title}</h2>
        {description ? (
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-ink-soft">{description}</p>
        ) : null}
      </div>
      {action}
    </div>
  );
}
