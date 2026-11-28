"use client";

import Link from "next/link";
import { ChevronsUpDown, LifeBuoy, Settings2 } from "lucide-react";
import { SignOutButton } from "@/components/auth/sign-out-button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn, initials } from "@/lib/utils";
import type { SwitchableWorkspace } from "./workspace-switcher";

export function UserMenu({
  user,
  workspace,
  collapsed,
}: {
  user: { name: string; email: string };
  workspace: SwitchableWorkspace;
  collapsed: boolean;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(
          "flex w-full items-center gap-2.5 px-1.5 py-1.5 text-left transition-colors hover:bg-canvas-deep",
          collapsed && "justify-center px-0",
        )}
        aria-label="Account menu"
      >
        <Avatar className="size-7">
          <AvatarFallback>{initials(user.name)}</AvatarFallback>
        </Avatar>
        {!collapsed ? (
          <>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-xs font-medium text-ink">{user.name}</span>
              <span className="block truncate font-mono text-[9px] text-ink-faint">
                {user.email}
              </span>
            </span>
            <ChevronsUpDown className="size-3.5 text-ink-faint" />
          </>
        ) : null}
      </DropdownMenuTrigger>

      <DropdownMenuContent align="start" side="top" className="w-60">
        <DropdownMenuLabel>Signed in</DropdownMenuLabel>
        <div className="px-2.5 pb-2">
          <p className="truncate text-xs font-medium text-ink">{user.name}</p>
          <p className="truncate font-mono text-[10px] text-ink-faint">{user.email}</p>
          <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-ink-faint">
            {workspace.roleKey} · {workspace.name}
          </p>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/app/settings">
            <Settings2 className="size-3.5" /> Workspace settings
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/app/help">
            <LifeBuoy className="size-3.5" /> Help & support
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <SignOutButton />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
