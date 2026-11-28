import type { Metadata } from "next";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { requireWorkspace } from "@/server/workspaces/context";
import { listNotifications, countUnreadNotifications } from "@/modules/notifications/queries";

export const metadata: Metadata = {
  title: {
    default: "Workspace",
    template: "%s · VERSZ",
  },
  robots: { index: false, follow: false },
};

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const context = await requireWorkspace();

  const [notifications, unreadCount] = await Promise.all([
    listNotifications(context.workspace.id, context.user.id),
    countUnreadNotifications(context.workspace.id, context.user.id),
  ]);

  const workspaces = context.workspaces.map((workspace) => ({
    id: workspace.id,
    name: workspace.name,
    slug: workspace.slug,
    roleKey: workspace.roleKey,
    plan: workspace.plan,
  }));

  return (
    <DashboardShell
      workspace={{
        id: context.workspace.id,
        name: context.workspace.name,
        slug: context.workspace.slug,
        roleKey: context.roleKey,
        plan: context.workspace.plan,
      }}
      workspaces={workspaces}
      user={{ name: context.user.name, email: context.user.email }}
      notifications={notifications}
      unreadCount={unreadCount}
    >
      {children}
    </DashboardShell>
  );
}
