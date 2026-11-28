import type { Metadata } from "next";
import { ModulePending } from "@/components/layout/module-pending";

export const metadata: Metadata = { title: "Unified Inbox" };

export default function InboxPage() {
  return (
    <ModulePending
      index="04"
      name="Unified Inbox"
      summary="Instagram, Messenger and WhatsApp conversations in one queue, with assignment and customer context."
      planned={[
        "A shared queue with unread state, search and platform filters.",
        "Assignment, status, snooze and internal notes with history.",
        "Replies that respect WhatsApp service windows and template requirements.",
        "Promote a conversation into a contact or lead without retyping details.",
      ]}
      dependsOn={["Meta webhooks", "Messaging permissions", "Contacts"]}
      existing={[
        {
          label: "Connections",
          href: "/app/connections",
          description: "Messaging scopes and the platform requirements for each channel.",
        },
        {
          label: "Overview",
          href: "/app",
          description: "Unread counts and recent threads from this workspace.",
        },
      ]}
    />
  );
}
