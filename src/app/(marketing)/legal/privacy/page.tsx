import type { Metadata } from "next";
import { LegalPage } from "@/components/marketing/legal-page";

export const metadata: Metadata = {
  title: "Privacy",
  description: "How VERSZ collects, uses and protects account, workspace and conversation data.",
};

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy"
      updated="28 November 2026"
      summary="What VERSZ stores, why it stores it, and how long it stays."
      sections={[
        {
          heading: "Data we process",
          body: [
            "Account data: your name, email address, hashed password and session metadata (IP address and user agent) required to keep you signed in.",
            "Workspace data: workspace names, membership, roles, invitations, settings and audit events.",
            "Connected platform data: account identifiers, display names, granted scopes, encrypted access tokens, published content, comments, messages, contact details and any metrics the platform reports to us.",
            "Operational data: publishing attempts, automation executions, job records, usage counters and error diagnostics.",
          ],
        },
        {
          heading: "Why we process it",
          body: [
            "To provide the workspace: authenticate you, authorise actions, publish content you schedule, display conversations and keep an audit trail.",
            "To operate reliably: retry failed jobs, diagnose errors, enforce plan limits and prevent abuse.",
            "To improve the product: aggregated, de-identified usage patterns. We do not sell personal data or use customer conversations to train third-party models.",
          ],
        },
        {
          heading: "AI processing",
          body: [
            "When you invoke an AI feature, the relevant prompt content is sent to the configured provider (currently Google Gemini) through our server. API keys never reach the browser.",
            "AI output is treated as a draft. It is not published or sent to a customer without an explicit approval path, and AI features are refused when a workspace has exhausted its configured limit.",
          ],
        },
        {
          heading: "Subprocessors",
          body: [
            "Vercel hosts the application. Neon provides PostgreSQL. Cloudflare R2 stores media. Google provides the AI provider integration. Each processes data only as needed to deliver the service.",
            "Connected platform data is also governed by Meta's terms, because it originates from Instagram, Facebook and WhatsApp.",
          ],
        },
        {
          heading: "Retention and deletion",
          body: [
            "Workspace data is retained while the workspace exists. Soft-deleted workspaces are excluded from all application queries and can be purged on request.",
            "Access tokens are deleted when an account is disconnected. Audit records may be retained for a limited period to investigate security incidents.",
          ],
        },
        {
          heading: "Security",
          body: [
            "Integration credentials are encrypted at rest with AES-256-GCM and versioned for key rotation. Sessions are HTTP-only and SameSite-protected. Tenant scoping is enforced server-side.",
            "No system is perfect. If we become aware of a breach affecting your data, we will notify affected workspace owners without undue delay.",
          ],
        },
        {
          heading: "Your choices",
          body: [
            "You can disconnect an account, remove team members, export workspace records and request deletion of your account.",
            "For privacy requests, write to support@versz.app from the email address associated with your account.",
          ],
        },
      ]}
    />
  );
}
