"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  Check,
  Menu,
  Plus,
  Search,
  UserPlus,
} from "lucide-react";
import { toast } from "sonner";
import { markNotificationsReadAction } from "@/modules/notifications/actions";
import { activeNavItem } from "./navigation";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn, formatRelative } from "@/lib/utils";
import type { NotificationRow } from "@/modules/notifications/queries";

export function Topbar({
  workspaceName,
  notifications,
  unreadCount,
  onOpenMobileNav,
  onOpenSearch,
}: {
  workspaceName: string;
  notifications: NotificationRow[];
  unreadCount: number;
  onOpenMobileNav: () => void;
  onOpenSearch: () => void;
}) {
  const pathname = usePathname();
  const current = activeNavItem(pathname);

  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-2 border-b border-line bg-canvas/95 px-3 backdrop-blur-[2px] sm:px-4">
      <button
        type="button"
        onClick={onOpenMobileNav}
        className="flex size-8 items-center justify-center border border-line bg-surface text-ink-soft transition-colors hover:text-ink lg:hidden"
        aria-label="Open navigation"
      >
        <Menu className="size-4" strokeWidth={1.5} />
      </button>

      <div className="flex min-w-0 items-center gap-2">
        <span className="hidden truncate font-mono text-[10px] uppercase tracking-[0.12em] text-ink-faint sm:block">
          {workspaceName}
        </span>
        <span aria-hidden className="hidden h-3 w-px bg-line-strong sm:block" />
        <span className="truncate text-sm font-medium text-ink">
          {current?.label ?? "Workspace"}
        </span>
      </div>

      <button
        type="button"
        onClick={onOpenSearch}
        className="ml-auto flex h-8 w-8 items-center justify-center border border-line bg-surface text-ink-soft transition-colors hover:text-ink sm:w-56 sm:justify-start sm:gap-2 sm:px-2.5"
        aria-label="Search workspace"
      >
        <Search className="size-3.5 shrink-0" strokeWidth={1.5} />
        <span className="hidden flex-1 text-left text-xs text-ink-faint sm:block">
          Search…
        </span>
        <kbd className="hidden border border-line bg-canvas-deep px-1 py-0.5 font-mono text-[9px] text-ink-faint sm:block">
          ⌘K
        </kbd>
      </button>

      <QuickCreate />

      <NotificationsMenu
        notifications={notifications}
        unreadCount={unreadCount}
      />
    </header>
  );
}

function QuickCreate() {
  const router = useRouter();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button size="sm" className="h-8" aria-label="Create">
          <Plus className="size-3.5" />
          <span className="hidden sm:inline">Create</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel>Quick create</DropdownMenuLabel>
        <DropdownMenuItem onSelect={() => router.push("/app/team?invite=1")}>
          <UserPlus className="size-3.5" />
          Invite a teammate
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => router.push("/app/connections")}>
          <Plus className="size-3.5" />
          Connect an account
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => router.push("/onboarding")}>
          <Plus className="size-3.5" />
          New workspace
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function NotificationsMenu({
  notifications,
  unreadCount,
}: {
  notifications: NotificationRow[];
  unreadCount: number;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);

  function markAllRead() {
    startTransition(async () => {
      const result = await markNotificationsReadAction();
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      router.refresh();
    });
  }

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger
        className="relative flex size-8 items-center justify-center border border-line bg-surface text-ink-soft transition-colors hover:text-ink"
        aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ""}`}
      >
        <Bell className="size-3.5" strokeWidth={1.5} />
        {unreadCount > 0 ? (
          <span className="absolute -right-px -top-px flex min-w-3.5 items-center justify-center bg-accent px-0.5 font-mono text-[9px] font-medium leading-3.5 text-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        ) : null}
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-80">
        <div className="flex items-center justify-between gap-2 px-2.5 py-2">
          <p className="label-mono-strong">Notifications</p>
          {unreadCount > 0 ? (
            <button
              type="button"
              onClick={markAllRead}
              disabled={pending}
              className="flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-ink-soft transition-colors hover:text-ink disabled:opacity-50"
            >
              <Check className="size-3" strokeWidth={2} />
              Mark read
            </button>
          ) : null}
        </div>
        <DropdownMenuSeparator />
        {notifications.length === 0 ? (
          <div className="px-3 py-8 text-center">
            <p className="text-xs font-medium text-ink">No notifications</p>
            <p className="mt-1 text-xs leading-relaxed text-ink-soft">
              Account activity, invitations and failed jobs will appear here.
            </p>
          </div>
        ) : (
          <ul className="max-h-80 overflow-y-auto">
            {notifications.map((item) => (
              <li key={item.id}>
                <DropdownMenuItem
                  asChild
                  className={cn(
                    "items-start",
                    !item.readAt && "bg-canvas/60",
                  )}
                >
                  <Link href={item.href ?? "/app"}>
                    <span
                      aria-hidden
                      className={cn(
                        "mt-1.5 size-1.5 shrink-0",
                        item.readAt ? "bg-line-strong" : "bg-accent",
                      )}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs font-medium text-ink">{item.title}</span>
                      <span className="mt-0.5 block text-xs leading-relaxed text-ink-soft">
                        {item.body}
                      </span>
                      <span className="mt-1 block font-mono text-[9px] uppercase tracking-wider text-ink-faint">
                        {formatRelative(item.createdAt)}
                      </span>
                    </span>
                  </Link>
                </DropdownMenuItem>
              </li>
            ))}
          </ul>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
