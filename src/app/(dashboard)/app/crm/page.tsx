import type { Metadata } from "next";
import { ModulePending } from "@/components/layout/module-pending";

export const metadata: Metadata = { title: "CRM" };

export default function CrmPage() {
  return (
    <ModulePending
      index="06"
      name="CRM"
      summary="Contacts, leads and customer history that begin in a real conversation rather than an import."
      planned={[
        "Contacts with platform identity, tags, notes and lifecycle stage.",
        "Leads with value, owner, source and a link to the originating conversation.",
        "A single timeline of messages, notes and customer events.",
        "Workspace-scoped access with role-based edit permissions.",
      ]}
      dependsOn={["Unified inbox", "Contacts schema", "Lead pipeline"]}
      existing={[
        {
          label: "Team",
          href: "/app/team",
          description: "The people who would own a contact or lead.",
        },
        {
          label: "Overview",
          href: "/app",
          description: "Lead count from this workspace's own records.",
        },
      ]}
    />
  );
}
