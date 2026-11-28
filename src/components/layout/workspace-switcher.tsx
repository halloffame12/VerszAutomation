"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, ChevronsUpDown, Loader2, Plus } from "lucide-react";
import { toast } from "sonner";
import { switchWorkspaceAction } from "@/modules/workspaces/actions";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn, initials } from "@/lib/utils";

export type SwitchableWorkspace = {
  id: string;
  name: string;
  slug: string;
  roleKey: string;
  plan: string;
};

export function WorkspaceSwitcher({
  workspace,
  workspaces,
  collapsed,
}: {
  workspace: SwitchableWorkspace;
  workspaces: SwitchableWorkspace[];
  collapsed: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);

  function select(id: string) {
    if (id === workspace.id) {
      setOpen(false);
      return;
    }

    startTransition(async () => {
      const result = await switchWorkspaceAction({ workspaceId: id });
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      setOpen(false);
      router.refresh();
    });
  }

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger
        className={cn(
          "group flex w-full items-center gap-2.5 border border-line bg-surface px-2.5 py-2 text-left transition-colors hover:border-line-strong",
          collapsed && "justify-center px-0",
        )}
        aria-label="Switch workspace"
      >
        <span className="relative flex size-7 shrink-0 items-center justify-center border border-ink bg-ink font-mono text-[10px] uppercase tracking-wider text-canvas">
          {initials(workspace.name)}
          <span className="absolute -right-px -top-px size-1 bg-accent" aria-hidden />
        </span>
        {!collapsed ? (
          <>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-xs font-medium text-ink">{workspace.name}</span>
              <span className="block font-mono text-[9px] uppercase tracking-[0.12em] text-ink-faint">
                {workspace.roleKey} · @{workspace.slug}
              </span>
            </span>
            {pending ? (
              <Loader2 className="size-3.5 animate-spin text-ink-faint" />
            ) : (
              <ChevronsUpDown className="size-3.5 text-ink-faint" />
            )}
          </>
        ) : null}
      </DropdownMenuTrigger>

      <DropdownMenuContent align="start" className="w-64">
        <DropdownMenuLabel>Workspaces</DropdownMenuLabel>
        {workspaces.map((item) => (
          <DropdownMenuItem
            key={item.id}
            onSelect={() => select(item.id)}
            className="items-start"
          >
            <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center">
              {item.id === workspace.id ? <Check className="size-3.5" strokeWidth={2} /> : null}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-xs font-medium text-ink">{item.name}</span>
              <span className="block font-mono text-[10px] uppercase tracking-wider text-ink-faint">
                {item.roleKey} · {item.plan}
              </span>
            </span>
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => router.push("/onboarding")}>
          <Plus className="size-3.5" />
          Create workspace
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
