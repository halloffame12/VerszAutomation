import type { Metadata } from "next";
import { ModulePending } from "@/components/layout/module-pending";

export const metadata: Metadata = { title: "Content Library" };

export default function LibraryPage() {
  return (
    <ModulePending
      index="02"
      name="Content Library"
      summary="Uploaded media, generated assets and the history of everything this workspace has published."
      planned={[
        "Media uploads stored in Cloudflare R2 with workspace-scoped access.",
        "Reusable captions, hashtag sets and brand voice notes.",
        "A chronological record of published posts with their platform response.",
        "Search and filter by platform, status and date.",
      ]}
      dependsOn={["Cloudflare R2", "Publisher", "Account sync"]}
      existing={[
        {
          label: "Overview",
          href: "/app",
          description: "Publishing counts from the workspace's own post records.",
        },
        {
          label: "Connections",
          href: "/app/connections",
          description: "Platform accounts that content can be published to.",
        },
      ]}
    />
  );
}
