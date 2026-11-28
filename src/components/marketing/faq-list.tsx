import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";

export function FaqList({
  items,
  className,
}: {
  items: ReadonlyArray<{ question: string; answer: string }>;
  className?: string;
}) {
  return (
    <div className={cn("divide-y divide-line border-y border-line", className)}>
      {items.map((item, index) => (
        <details key={item.question} className="group">
          <summary className="flex list-none items-start justify-between gap-6 px-1 py-4 transition-colors hover:bg-canvas-deep/60 [&::-webkit-details-marker]:hidden">
            <span className="flex gap-4">
              <span className="mt-0.5 font-mono text-2xs text-ink-faint">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="text-sm font-medium text-ink">{item.question}</span>
            </span>
            <Plus
              className="mt-0.5 size-4 shrink-0 text-ink-soft transition-transform duration-200 group-open:rotate-45"
              strokeWidth={1.5}
              aria-hidden
            />
          </summary>
          <div className="pb-5 pl-11 pr-8">
            <p className="max-w-2xl text-sm leading-relaxed text-ink-soft text-pretty">
              {item.answer}
            </p>
          </div>
        </details>
      ))}
    </div>
  );
}
