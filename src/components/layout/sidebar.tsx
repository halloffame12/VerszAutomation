"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import { NAV_GROUPS, UTILITY_NAV, activeNavItem } from "./navigation";
import { WorkspaceSwitcher, type SwitchableWorkspace } from "./workspace-switcher";
import { UserMenu } from "./user-menu";
import { LogoMark, Wordmark } from "@/components/ui/logo";
import { cn } from "@/lib/utils";

export function Sidebar({
  workspace,
  workspaces,
  user,
  collapsed,
  onToggleCollapse,
  onCloseMobile,
}: {
  workspace: SwitchableWorkspace;
  workspaces: SwitchableWorkspace[];
  user: { name: string; email: string };
  collapsed: boolean;
  onToggleCollapse: () => void;
  onCloseMobile: () => void;
}) {
  const pathname = usePathname();
  const active = activeNavItem(pathname);

  return (
    <aside
      className={cn(
        "flex h-full flex-col border-r border-line bg-canvas",
        collapsed ? "w-[68px]" : "w-[268px]",
      )}
    >
      <div
        className={cn(
          "flex h-14 shrink-0 items-center border-b border-line px-3",
          collapsed ? "justify-center" : "justify-between",
        )}
      >
        <Link href="/app" className="flex items-center gap-2.5" aria-label="VERSZ dashboard">
          <LogoMark />
          {!collapsed ? <Wordmark size="sm" /> : null}
        </Link>

        {!collapsed ? (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onToggleCollapse}
              className="hidden size-7 items-center justify-center text-ink-soft transition-colors hover:bg-canvas-deep hover:text-ink lg:flex"
              aria-label="Collapse sidebar"
            >
              <PanelLeftClose className="size-4" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={onCloseMobile}
              className="flex size-7 items-center justify-center text-ink-soft hover:bg-canvas-deep lg:hidden"
              aria-label="Close navigation"
            >
              <X className="size-4" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={onToggleCollapse}
            className="absolute left-14 hidden size-6 items-center justify-center border border-line bg-canvas text-ink-soft lg:flex"
            aria-label="Expand sidebar"
          >
            <PanelLeftOpen className="size-3" strokeWidth={1.5} />
          </button>
        )}
      </div>

      <div className={cn("shrink-0 p-2", collapsed && "px-1.5")}>
        <WorkspaceSwitcher
          workspace={workspace}
          workspaces={workspaces}
          collapsed={collapsed}
        />
      </div>

      <nav aria-label="Workspace" className="scrollbar-thin flex-1 overflow-y-auto px-2 pb-4">
        {NAV_GROUPS.map((group) => (
          <div key={group.label} className="mt-4 first:mt-2">
            {!collapsed ? (
              <p className="label-mono px-2 pb-1.5 text-[10px]">{group.label}</p>
            ) : (
              <div className="mx-1.5 mb-1.5 h-px bg-line" aria-hidden />
            )}
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const isActive = active?.href === item.href;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      title={collapsed ? item.label : undefined}
                      aria-current={isActive ? "page" : undefined}
                      className={cn(
                        "group relative flex items-center gap-2.5 border-l-2 px-2 py-[7px] text-sm transition-colors",
                        isActive
                          ? "border-accent bg-surface text-ink"
                          : "border-transparent text-ink-soft hover:bg-canvas-deep hover:text-ink",
                        collapsed && "justify-center px-0",
                      )}
                    >
                      <item.icon
                        className={cn(
                          "size-4 shrink-0",
                          isActive ? "text-ink" : "text-ink-faint group-hover:text-ink",
                        )}
                        strokeWidth={1.5}
                      />
                      {!collapsed ? (
                        <span className="truncate">{item.label}</span>
                      ) : null}
                      {!collapsed && item.pending ? (
                        <span
                          aria-hidden
                          className="ml-auto size-1 shrink-0 bg-line-strong"
                          title="Module in development"
                        />
                      ) : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}

        <div className="mt-5 border-t border-line pt-3">
          {!collapsed ? <p className="label-mono px-2 pb-1.5 text-[10px]">Manage</p> : null}
          <ul className="space-y-0.5">
            {UTILITY_NAV.map((item) => {
              const isActive = active?.href === item.href;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    title={collapsed ? item.label : undefined}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "group relative flex items-center gap-2.5 border-l-2 px-2 py-[7px] text-sm transition-colors",
                      isActive
                        ? "border-accent bg-surface text-ink"
                        : "border-transparent text-ink-soft hover:bg-canvas-deep hover:text-ink",
                      collapsed && "justify-center px-0",
                    )}
                  >
                    <item.icon
                      className={cn(
                        "size-4 shrink-0",
                        isActive ? "text-ink" : "text-ink-faint group-hover:text-ink",
                      )}
                      strokeWidth={1.5}
                    />
                    {!collapsed ? <span className="truncate">{item.label}</span> : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      <div className={cn("shrink-0 border-t border-line p-2", collapsed && "px-1.5")}>
        <UserMenu user={user} workspace={workspace} collapsed={collapsed} />
      </div>
    </aside>
  );
}
