import type { Metadata } from "next";
import { ModulePending } from "@/components/layout/module-pending";

export const metadata: Metadata = { title: "Publisher" };

export default function PublisherPage() {
  return (
    <ModulePending
      index="01"
      name="Publisher"
      summary="Compose once, validate per platform, and schedule content against real connected accounts."
      planned={[
        "A single post record with platform-specific variants for Instagram, Facebook and WhatsApp.",
        "Media validation for format, dimensions and carousel limits before anything reaches Meta.",
        "Draft, approval and scheduled states with an immutable attempt history.",
        "Per-variant publishing jobs with bounded retries and the provider's actual response.",
      ]}
      dependsOn={["Meta OAuth", "Encrypted credentials", "Media storage", "Job runner"]}
      existing={[
        {
          label: "Connections",
          href: "/app/connections",
          description: "See which accounts exist and which server configuration is missing.",
        },
        {
          label: "Overview",
          href: "/app",
          description: "Scheduled and published counts from this workspace's records.",
        },
      ]}
    />
  );
}
