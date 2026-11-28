import type { Metadata } from "next";
import { ModulePending } from "@/components/layout/module-pending";

export const metadata: Metadata = { title: "Automations" };

export default function AutomationsPage() {
  return (
    <ModulePending
      index="05"
      name="Automations"
      summary="Triggers, conditions and actions with execution logs, retry budgets and loop protection."
      planned={[
        "Triggers for messages, comments, new leads and scheduled times.",
        "Conditions for keywords, platform, tags, assignment and business hours.",
        "Actions for reply, assign, tag, create lead, notify and wait.",
        "Idempotent execution with per-step logs and a bounded depth guard.",
      ]}
      dependsOn={["Webhook receiver", "Job runner", "Inbox", "CRM"]}
      existing={[
        {
          label: "Overview",
          href: "/app",
          description: "Active workflow and execution counts from this workspace.",
        },
        {
          label: "Help & Support",
          href: "/app/help",
          description: "Where the automation engine sits on the roadmap.",
        },
      ]}
    />
  );
}
