import { ArrowUpRight, Paperclip, Send, Sparkles } from "lucide-react";
import { PlatformMark } from "@/components/ui/platform-mark";
import { cn } from "@/lib/utils";

/**
 * These are real compositions built from the product's own primitives. They
 * illustrate interface structure; they do not assert live account metrics.
 */

export function PreviewFrame({
  label,
  children,
  className,
  footer,
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
  footer?: React.ReactNode;
}) {
  return (
    <div className={cn("border border-line-strong bg-surface", className)}>
      <div className="flex items-center justify-between gap-3 border-b border-line bg-surface-muted px-3 py-2">
        <div className="flex items-center gap-2">
          <span className="size-1.5 bg-accent" aria-hidden />
          <span className="label-mono-strong">{label}</span>
        </div>
        <span className="label-mono">Interface preview</span>
      </div>
      {children}
      {footer ? (
        <div className="border-t border-line bg-surface-muted px-3 py-2">{footer}</div>
      ) : null}
    </div>
  );
}

export function InboxPreview() {
  return (
    <PreviewFrame label="Unified inbox">
      <div className="grid grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
        <div className="border-r border-line">
          <div className="flex items-center justify-between border-b border-line px-3 py-2">
            <span className="label-mono">Open · 3</span>
            <span className="font-mono text-2xs text-ink-faint">⌘K</span>
          </div>
          <ul className="divide-y divide-line">
            {[
              {
                platform: "whatsapp" as const,
                name: "Amelia Hart",
                text: "Table for four on Friday?",
                time: "2m",
                unread: true,
              },
              {
                platform: "instagram" as const,
                name: "noah.builds",
                text: "Do you ship to Leeds?",
                time: "18m",
                unread: true,
              },
              {
                platform: "facebook" as const,
                name: "Priya Raman",
                text: "Loved the new menu.",
                time: "1h",
                unread: false,
              },
            ].map((row) => (
              <li
                key={row.name}
                className={cn(
                  "flex flex-col gap-1 px-3 py-2.5",
                  row.unread && "bg-canvas/60",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-1.5">
                    <PlatformMark platform={row.platform} />
                    <span className="truncate text-xs font-medium text-ink">{row.name}</span>
                  </div>
                  <span className="font-mono text-[10px] text-ink-faint">{row.time}</span>
                </div>
                <p className="truncate pl-6.5 text-2xs text-ink-soft">{row.text}</p>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col">
          <div className="flex items-center justify-between gap-2 border-b border-line px-3 py-2">
            <div className="flex items-center gap-2">
              <PlatformMark platform="whatsapp" />
              <div className="leading-tight">
                <p className="text-xs font-medium text-ink">Amelia Hart</p>
                <p className="font-mono text-[10px] uppercase tracking-wider text-ink-faint">
                  Customer · WhatsApp
                </p>
              </div>
            </div>
            <span className="border border-warning/30 bg-warning-soft px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-warning">
              Open
            </span>
          </div>

          <div className="flex-1 space-y-2.5 px-3 py-3">
            <div className="max-w-[85%] border border-line bg-surface-muted px-2.5 py-1.5">
              <p className="text-2xs leading-relaxed text-ink">
                Hi — do you have a table for four on Friday evening?
              </p>
              <p className="mt-1 font-mono text-[9px] text-ink-faint">10:42</p>
            </div>
            <div className="ml-auto max-w-[88%] border border-ink bg-ink px-2.5 py-1.5 text-canvas">
              <p className="text-2xs leading-relaxed">
                We do — 7:30pm works. Should I hold it under your name?
              </p>
              <p className="mt-1 font-mono text-[9px] text-canvas/60">10:44 · Delivered</p>
            </div>
            <div className="flex items-center gap-1.5 pl-0.5">
              <Sparkles className="size-3 text-accent" strokeWidth={1.5} />
              <span className="font-mono text-[9px] uppercase tracking-wider text-ink-soft">
                AI draft ready · awaiting approval
              </span>
            </div>
          </div>

          <div className="border-t border-line p-2">
            <div className="flex items-center gap-2 border border-line-strong bg-surface px-2 py-1.5">
              <span className="flex-1 text-2xs text-ink-faint">Write a reply…</span>
              <Paperclip className="size-3 text-ink-faint" strokeWidth={1.5} />
              <span className="flex size-5 items-center justify-center bg-ink text-canvas">
                <Send className="size-2.5" strokeWidth={1.5} />
              </span>
            </div>
          </div>
        </div>
      </div>
    </PreviewFrame>
  );
}

export function PublishingPreview() {
  const items = [
    {
      platform: "instagram" as const,
      title: "Autumn menu — carousel",
      meta: "3 slides · 12:00",
      status: "Scheduled",
      tone: "warning",
    },
    {
      platform: "facebook" as const,
      title: "Weekend opening hours",
      meta: "Single image · 17:30",
      status: "Scheduled",
      tone: "warning",
    },
    {
      platform: "whatsapp" as const,
      title: "Reservation reminder",
      meta: "Approved template",
      status: "Draft",
      tone: "neutral",
    },
  ];

  return (
    <PreviewFrame label="Publishing queue">
      <div className="divide-y divide-line">
        {items.map((item) => (
          <div key={item.title} className="flex items-center gap-3 px-3 py-2.5">
            <PlatformMark platform={item.platform} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-ink">{item.title}</p>
              <p className="font-mono text-[10px] uppercase tracking-wider text-ink-faint">
                {item.meta}
              </p>
            </div>
            <span
              className={cn(
                "shrink-0 border px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider",
                item.tone === "warning"
                  ? "border-warning/30 bg-warning-soft text-warning"
                  : "border-line-strong bg-canvas-deep text-ink-soft",
              )}
            >
              {item.status}
            </span>
          </div>
        ))}
      </div>
      <div className="border-t border-line bg-canvas px-3 py-2">
        <div className="flex items-center justify-between">
          <span className="label-mono">Next 7 days</span>
          <span className="font-mono text-[10px] text-ink-soft">2 scheduled</span>
        </div>
        <div className="mt-2 grid grid-cols-7 gap-1">
          {["M", "T", "W", "T", "F", "S", "S"].map((day, index) => (
            <div key={`${day}-${index}`} className="text-center">
              <div className="font-mono text-[9px] text-ink-faint">{day}</div>
              <div
                className={cn(
                  "mt-1 h-6 border border-line",
                  index === 2 || index === 4 ? "bg-accent/15" : "bg-surface",
                )}
              />
            </div>
          ))}
        </div>
      </div>
    </PreviewFrame>
  );
}

export function AutomationPreview() {
  return (
    <PreviewFrame label="Automation builder">
      <div className="space-y-0 p-3">
        <FlowNode
          index="01"
          kind="Trigger"
          title="New WhatsApp message"
          detail="WhatsApp Business · any number"
        />
        <FlowConnector />
        <FlowNode
          index="02"
          kind="Condition"
          title="Message contains “reservation”"
          detail="Keyword match · case insensitive"
        />
        <FlowConnector />
        <div className="grid gap-2 sm:grid-cols-2">
          <FlowNode
            index="03"
            kind="Action"
            title="Generate AI reply"
            detail="Tone: warm · brand voice"
            accent
          />
          <FlowNode
            index="04"
            kind="Action"
            title="Assign to host team"
            detail="Round-robin · business hours"
          />
        </div>
      </div>
      <div className="flex items-center justify-between border-t border-line bg-surface-muted px-3 py-2">
        <span className="label-mono">Loop guard · depth 5</span>
        <span className="flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-success">
          <span className="size-1.5 rounded-full bg-success" aria-hidden />
          Active
        </span>
      </div>
    </PreviewFrame>
  );
}

function FlowNode({
  index,
  kind,
  title,
  detail,
  accent,
}: {
  index: string;
  kind: string;
  title: string;
  detail: string;
  accent?: boolean;
}) {
  return (
    <div
      className={cn(
        "border bg-surface px-3 py-2.5",
        accent ? "border-accent/50" : "border-line-strong",
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="label-mono">
          {index} · {kind}
        </span>
        {accent ? <ArrowUpRight className="size-3 text-accent" strokeWidth={1.5} /> : null}
      </div>
      <p className="mt-1 text-xs font-medium text-ink">{title}</p>
      <p className="mt-0.5 font-mono text-[10px] text-ink-faint">{detail}</p>
    </div>
  );
}

function FlowConnector() {
  return (
    <div className="flex h-4 items-center pl-4" aria-hidden>
      <span className="h-full w-px bg-line-strong" />
    </div>
  );
}

export function ReportPreview() {
  return (
    <PreviewFrame
      label="Account report"
      footer={
        <p className="font-mono text-[10px] leading-relaxed text-ink-soft">
          Metrics appear only after a connected account reports them.
        </p>
      }
    >
      <div className="grid grid-cols-3 divide-x divide-line">
        {[
          { label: "Reach", note: "Instagram" },
          { label: "Conversations", note: "All channels" },
          { label: "Response time", note: "Median" },
        ].map((metric) => (
          <div key={metric.label} className="px-3 py-3">
            <p className="label-mono">{metric.label}</p>
            <p className="mt-1.5 font-display text-xl text-ink-faint">—</p>
            <p className="mt-1 font-mono text-[9px] uppercase tracking-wider text-ink-faint">
              {metric.note}
            </p>
          </div>
        ))}
      </div>
      <div className="border-t border-line p-3">
        <div className="flex h-16 items-end gap-1" aria-hidden>
          {[18, 26, 22, 34, 30, 42, 38, 48, 44, 56, 52, 62].map((height, index) => (
            <div
              key={index}
              className="flex-1 border-t border-line-strong bg-canvas-deep"
              style={{ height: `${height}%` }}
            />
          ))}
        </div>
        <div className="mt-2 flex justify-between">
          <span className="label-mono">No data</span>
          <span className="label-mono">Connect an account</span>
        </div>
      </div>
    </PreviewFrame>
  );
}
