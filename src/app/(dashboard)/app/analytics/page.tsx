import type { Metadata } from "next";
import { ModulePending } from "@/components/layout/module-pending";

export const metadata: Metadata = { title: "Analytics" };

export default function AnalyticsPage() {
  return (
    <ModulePending
      index="08"
      name="Analytics"
      summary="Performance from connected accounts and internal operational metrics, with gaps stated instead of filled."
      planned={[
        "Account and post snapshots collected from the platform APIs with source attribution.",
        "Conversation volume, response time and automation success from internal events.",
        "Date, account and platform filtering across every report.",
        "Explicit “not reported by the platform” states for unsupported metrics.",
      ]}
      dependsOn={["Account sync", "Webhook events", "Analytics snapshots"]}
      existing={[
        {
          label: "Overview",
          href: "/app",
          description: "Operational counts that come from this workspace's own records.",
        },
        {
          label: "Connections",
          href: "/app/connections",
          description: "Which accounts would provide platform metrics.",
        },
      ]}
    />
  );
}
