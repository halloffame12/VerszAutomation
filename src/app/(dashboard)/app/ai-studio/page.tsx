import type { Metadata } from "next";
import { ModulePending } from "@/components/layout/module-pending";

export const metadata: Metadata = { title: "AI Studio" };

export default function AiStudioPage() {
  return (
    <ModulePending
      index="03"
      name="AI Studio"
      summary="Provider-independent assistance for captions, replies and summaries, with workspace limits and human approval."
      planned={[
        "Caption, hashtag and content-idea generation using the workspace brand voice.",
        "Reply drafts and conversation summaries that require an explicit approval step.",
        "Lead classification from conversation content, validated against a schema.",
        "Per-workspace usage counters and refusals when the configured limit is reached.",
      ]}
      dependsOn={["AI provider key", "Unified inbox", "Content Library"]}
      existing={[
        {
          label: "Overview",
          href: "/app",
          description: "Deployment readiness shows whether an AI provider is configured.",
        },
        {
          label: "Help & Support",
          href: "/app/help",
          description: "What the AI layer is designed to do and what it will not do.",
        },
      ]}
    />
  );
}
