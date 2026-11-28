import type { Metadata } from "next";
import { LegalPage } from "@/components/marketing/legal-page";

export const metadata: Metadata = {
  title: "Security",
  description:
    "How VERSZ isolates tenants, protects credentials and handles platform webhooks.",
};

export default function SecurityPage() {
  return (
    <LegalPage
      title="Security"
      updated="28 November 2026"
      summary="The controls implemented in the product today, and the ones still ahead."
      sections={[
        {
          heading: "Authentication",
          body: [
            "Identity is handled by Better Auth with email and password. Passwords are hashed with a memory-hard algorithm; VERSZ never stores plaintext passwords.",
            "Sessions use HTTP-only, SameSite=Lax cookies and are marked Secure in production. Sign-in and sign-up endpoints have stricter rate limits than general API traffic.",
          ],
        },
        {
          heading: "Tenant isolation",
          body: [
            "Every business-owned row carries a workspace identifier. Server code resolves the active workspace from the session, verifies membership, and only then runs a query scoped to that workspace.",
            "A workspace identifier supplied by the browser is treated as a preference, never as an authorisation claim. Automated tests cover cross-tenant access attempts.",
          ],
        },
        {
          heading: "Authorization",
          body: [
            "Roles map to explicit capabilities (for example content:publish or members:invite). Server actions and route handlers check the capability before reading or mutating data.",
            "Hiding a button is a usability decision. It is never the security boundary.",
          ],
        },
        {
          heading: "Credential encryption",
          body: [
            "Meta access tokens are sealed with AES-256-GCM using a 32-byte key held only in the server environment. Each payload uses a random IV and an authentication tag.",
            "Payloads are versioned so keys can rotate. A previous key may be configured to decrypt existing records while new writes use the current key. Credentials are never selected into client-facing queries or written to logs.",
          ],
        },
        {
          heading: "Webhooks and external events",
          body: [
            "Incoming Meta webhooks are verified against the app secret signature where the platform provides one. Events are deduplicated by provider event identifier before processing.",
            "Publishing and automation jobs carry idempotency keys so a retried delivery cannot duplicate a post or a customer message.",
          ],
        },
        {
          heading: "Input validation and abuse controls",
          body: [
            "Every mutation parses input with a shared schema and returns field-level errors. Unexpected exceptions are logged with context rather than silently swallowed.",
            "Workspace creation, invitations and authentication endpoints are rate limited. Invitation tokens are random, single-use and stored only as SHA-256 hashes.",
          ],
        },
        {
          heading: "Audit trail",
          body: [
            "Workspace creation, member changes, invitations, publishing attempts and automation runs are recorded with actor, target and timestamp.",
            "Audit records are scoped to the workspace and are not editable from the application interface.",
          ],
        },
        {
          heading: "Reporting a vulnerability",
          body: [
            "Write to security@versz.app with a description and reproduction steps. Do not include live access tokens or customer data in your first message.",
            "We will acknowledge receipt, investigate, and coordinate disclosure. Good-faith research that respects privacy and does not degrade service is welcome.",
          ],
        },
        {
          heading: "Known gaps",
          body: [
            "Early access has not yet completed an independent penetration test. A content security policy is planned alongside the production deployment review.",
            "Background job execution and platform integrations are under active development. This page will be updated as those controls land, rather than describing them as complete.",
          ],
        },
      ]}
    />
  );
}
