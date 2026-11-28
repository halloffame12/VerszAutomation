import {
  ChartNoAxesColumn,
  Contact,
  CreditCard,
  Gauge,
  Inbox,
  LibraryBig,
  LifeBuoy,
  Megaphone,
  Plug,
  Send,
  Settings2,
  Sparkles,
  Users,
  Workflow,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  href: string;
  label: string;
  description: string;
  icon: LucideIcon;
  /** Module not yet available in this build. */
  pending?: boolean;
};

export type NavGroup = {
  label: string;
  items: NavItem[];
};

export const NAV_GROUPS: NavGroup[] = [
  {
    label: "Operate",
    items: [
      {
        href: "/app",
        label: "Overview",
        description: "Workspace activity and operational health",
        icon: Gauge,
      },
      {
        href: "/app/connections",
        label: "Connections",
        description: "Instagram, Facebook and WhatsApp accounts",
        icon: Plug,
      },
      {
        href: "/app/publisher",
        label: "Publisher",
        description: "Compose, schedule and publish content",
        icon: Send,
        pending: true,
      },
      {
        href: "/app/library",
        label: "Content Library",
        description: "Media assets and post history",
        icon: LibraryBig,
        pending: true,
      },
      {
        href: "/app/ai-studio",
        label: "AI Studio",
        description: "Captions, replies and content assistance",
        icon: Sparkles,
        pending: true,
      },
    ],
  },
  {
    label: "Engage",
    items: [
      {
        href: "/app/inbox",
        label: "Unified Inbox",
        description: "Conversations across every channel",
        icon: Inbox,
        pending: true,
      },
      {
        href: "/app/automations",
        label: "Automations",
        description: "Triggers, conditions and workflow actions",
        icon: Workflow,
        pending: true,
      },
      {
        href: "/app/crm",
        label: "CRM",
        description: "Contacts, leads and customer history",
        icon: Contact,
        pending: true,
      },
      {
        href: "/app/campaigns",
        label: "Campaigns",
        description: "Template campaigns and delivery",
        icon: Megaphone,
        pending: true,
      },
      {
        href: "/app/analytics",
        label: "Analytics",
        description: "Performance from connected accounts",
        icon: ChartNoAxesColumn,
        pending: true,
      },
    ],
  },
];

export const UTILITY_NAV: NavItem[] = [
  {
    href: "/app/team",
    label: "Team",
    description: "Members, roles and invitations",
    icon: Users,
  },
  {
    href: "/app/billing",
    label: "Billing",
    description: "Plan, seats and usage",
    icon: CreditCard,
  },
  {
    href: "/app/settings",
    label: "Settings",
    description: "Workspace profile and preferences",
    icon: Settings2,
  },
  {
    href: "/app/help",
    label: "Help & Support",
    description: "Guides, status and contact",
    icon: LifeBuoy,
  },
];

export const ALL_NAV: NavItem[] = [...NAV_GROUPS.flatMap((group) => group.items), ...UTILITY_NAV];

/** Longest-prefix match so nested routes keep the parent item active. */
export function activeNavItem(pathname: string): NavItem | undefined {
  return [...ALL_NAV]
    .sort((a, b) => b.href.length - a.href.length)
    .find((item) => pathname === item.href || pathname.startsWith(`${item.href}/`));
}
