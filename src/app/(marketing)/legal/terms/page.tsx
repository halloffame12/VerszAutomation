import type { Metadata } from "next";
import { LegalPage } from "@/components/marketing/legal-page";

export const metadata: Metadata = {
  title: "Terms",
  description: "The terms that govern use of the VERSZ workspace during early access.",
};

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms"
      updated="28 November 2026"
      summary="The agreement between you and VERSZ for use of the workspace."
      sections={[
        {
          heading: "Acceptance",
          body: [
            "By creating an account or using VERSZ you agree to these terms. If you are using VERSZ on behalf of a business, you confirm you have authority to bind that business.",
            "Early access software changes frequently. Features described on the marketing site may be planned rather than available, and the interface will say so.",
          ],
        },
        {
          heading: "Accounts and workspaces",
          body: [
            "You are responsible for the accuracy of your account information and for keeping credentials secure. You must be old enough to enter a binding contract in your jurisdiction.",
            "A workspace owner controls membership and roles. Removing a member revokes their access to that workspace but does not delete their personal account.",
          ],
        },
        {
          heading: "Connected platforms",
          body: [
            "Connecting Instagram, Facebook or WhatsApp requires you to authorise VERSZ through Meta. Your use of those platforms remains governed by Meta's terms and policies.",
            "You confirm that you have the right to manage every account you connect, and that your content and messaging comply with platform policy and applicable law.",
          ],
        },
        {
          heading: "Acceptable use",
          body: [
            "Do not use VERSZ to send unsolicited bulk messages, evade platform limits, scrape data, impersonate others, distribute malware, or process data you are not authorised to process.",
            "Automated messaging must respect opt-outs, platform response windows and template rules. We may suspend workspaces that generate credible abuse reports.",
          ],
        },
        {
          heading: "Content and ownership",
          body: [
            "You retain ownership of the content, contacts and conversation data you bring to VERSZ. You grant us a limited licence to store, transmit and display that data solely to operate the service.",
            "We retain ownership of the VERSZ software, design system and brand. Feedback you provide may be used to improve the product without obligation.",
          ],
        },
        {
          heading: "Billing",
          body: [
            "Billing is not enabled during early access. Every workspace runs on the Free plan and no payment method is collected.",
            "When paid plans open, pricing and limits will be shown in the app before any charge. Continued use after a plan change constitutes acceptance of the new price for that billing period.",
          ],
        },
        {
          heading: "Availability and liability",
          body: [
            "VERSZ is provided on an as-is basis during early access. We do not guarantee uninterrupted availability, and third-party platform outages or policy changes are outside our control.",
            "To the maximum extent permitted by law, our aggregate liability is limited to the amount you paid us in the twelve months preceding the claim, or zero during free early access.",
          ],
        },
        {
          heading: "Termination and changes",
          body: [
            "You may stop using VERSZ at any time. We may suspend or terminate access for material breach of these terms or risk to other customers.",
            "We may update these terms as the product develops. Material changes will be communicated to workspace owners before they take effect.",
          ],
        },
      ]}
    />
  );
}
