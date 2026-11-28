import type { Metadata } from "next";
import { ModulePending } from "@/components/layout/module-pending";

export const metadata: Metadata = { title: "Campaigns" };

export default function CampaignsPage() {
  return (
    <ModulePending
      index="07"
      name="Campaigns"
      summary="Template-based outreach with audience rules, delivery tracking and platform compliance."
      planned={[
        "Audience segments built from contacts and lead attributes.",
        "WhatsApp template campaigns with approval status surfaced before sending.",
        "Scheduled delivery with per-recipient delivery and failure records.",
        "Opt-out handling and workspace-level sending limits.",
      ]}
      dependsOn={["CRM", "WhatsApp templates", "Job runner"]}
      existing={[
        {
          label: "Connections",
          href: "/app/connections",
          description: "WhatsApp account requirements and template constraints.",
        },
        {
          label: "Billing",
          href: "/app/billing",
          description: "Plan limits that will apply to campaigns.",
        },
      ]}
    />
  );
}
