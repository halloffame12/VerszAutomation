"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CornerDownLeft, Plus, Search } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { ALL_NAV } from "./navigation";
import { cn } from "@/lib/utils";

type Command = {
  id: string;
  label: string;
  description: string;
  href?: string;
  action?: () => void;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  group: string;
};

export function CommandPalette({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const commands = useMemo<Command[]>(() => {
    const navigation = ALL_NAV.map((item) => ({
      id: item.href,
      label: item.label,
      description: item.description,
      href: item.href,
      icon: item.icon,
      group: "Navigate",
    }));

    const actions: Command[] = [
      {
        id: "create-workspace",
        label: "Create workspace",
        description: "Start a new workspace for another business",
        href: "/onboarding",
        icon: Plus,
        group: "Actions",
      },
      {
        id: "invite",
        label: "Invite a teammate",
        description: "Create an invitation link with a role",
        href: "/app/team?invite=1",
        icon: Plus,
        group: "Actions",
      },
    ];

    return [...navigation, ...actions];
  }, []);

  const results = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return commands;
    return commands.filter(
      (command) =>
        command.label.toLowerCase().includes(term) ||
        command.description.toLowerCase().includes(term) ||
        command.group.toLowerCase().includes(term),
    );
  }, [commands, query]);

  const [prevOpen, setPrevOpen] = useState(open);
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) {
      setQuery("");
      setActiveIndex(0);
    }
  }

  useEffect(() => {
    if (!open) return;
    const frame = window.setTimeout(() => inputRef.current?.focus(), 30);
    return () => window.clearTimeout(frame);
  }, [open]);

  function run(command: Command | undefined) {
    if (!command) return;
    onOpenChange(false);
    if (command.href) router.push(command.href);
    command.action?.();
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) => Math.min(index + 1, results.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => Math.max(index - 1, 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      run(results[activeIndex]);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="md" className="p-0" aria-describedby={undefined}>
        <div className="flex items-center gap-2 border-b border-line px-3">
          <Search className="size-4 shrink-0 text-ink-faint" strokeWidth={1.5} />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={onKeyDown}
            placeholder="Search modules and actions…"
            className="h-12 w-full bg-transparent text-sm text-ink placeholder:text-ink-faint focus:outline-none"
            aria-label="Search"
            role="combobox"
            aria-expanded
            aria-controls="command-results"
          />
          <kbd className="hidden border border-line bg-canvas-deep px-1.5 py-0.5 font-mono text-[10px] text-ink-faint sm:block">
            ESC
          </kbd>
        </div>

        <div id="command-results" className="max-h-80 overflow-y-auto p-1.5" role="listbox">
          {results.length === 0 ? (
            <div className="px-3 py-8 text-center">
              <p className="text-sm text-ink">No matches</p>
              <p className="mt-1 text-xs text-ink-soft">
                Try a module name such as “inbox” or “billing”.
              </p>
            </div>
          ) : (
            results.map((command, index) => (
              <button
                key={command.id}
                type="button"
                role="option"
                aria-selected={index === activeIndex}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => run(command)}
                className={cn(
                  "flex w-full items-center gap-3 px-2.5 py-2 text-left transition-colors",
                  index === activeIndex ? "bg-canvas-deep" : "hover:bg-canvas-deep/60",
                )}
              >
                <span className="flex size-6 shrink-0 items-center justify-center border border-line bg-surface">
                  <command.icon className="size-3.5 text-ink-soft" strokeWidth={1.5} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm text-ink">{command.label}</span>
                  <span className="block truncate text-xs text-ink-faint">
                    {command.description}
                  </span>
                </span>
                <span className="label-mono hidden sm:block">{command.group}</span>
                {index === activeIndex ? (
                  <CornerDownLeft className="size-3 text-ink-faint" strokeWidth={1.5} />
                ) : null}
              </button>
            ))
          )}
        </div>

        <div className="flex items-center justify-between border-t border-line bg-surface-muted px-3 py-2">
          <span className="label-mono">Navigate</span>
          <span className="label-mono">↑ ↓ to move · ↵ to open</span>
        </div>
      </DialogContent>
    </Dialog>
  );
}
