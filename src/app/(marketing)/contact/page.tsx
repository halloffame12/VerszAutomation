import type { Metadata } from "next";
import { Clock3, Mail, ShieldAlert } from "lucide-react";
import { Container, Eyebrow, Section } from "@/components/marketing/section";
import { ContactForm } from "@/components/marketing/contact-form";
import { SITE } from "@/config/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Talk to the VERSZ team about support, plans, partnerships or security.",
};

export default function ContactPage() {
  return (
    <>
      <Container>
        <div className="border-b border-line px-5 py-14 sm:px-8 lg:py-20">
          <Eyebrow index="Contact">Talk to a person</Eyebrow>
          <h1 className="mt-5 max-w-3xl text-display font-medium text-balance">
            Tell us what you are trying to operate.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-ink-soft text-pretty">
            Support, plans, platform access or security — the message goes to a human. We do
            not use a ticket deflection bot.
          </p>
        </div>
      </Container>

      <Container>
        <div className="grid lg:grid-cols-12">
          <aside className="border-b border-line px-5 py-10 sm:px-8 lg:col-span-4 lg:border-b-0 lg:border-r lg:py-14">
            <div className="space-y-8">
              <div>
                <p className="label-mono">Direct email</p>
                <a
                  href={`mailto:${SITE.supportEmail}`}
                  className="mt-2 flex items-center gap-2 text-sm font-medium text-ink hover:text-accent"
                >
                  <Mail className="size-3.5" strokeWidth={1.5} />
                  {SITE.supportEmail}
                </a>
                <a
                  href={`mailto:${SITE.salesEmail}`}
                  className="mt-2 flex items-center gap-2 text-sm text-ink-soft hover:text-ink"
                >
                  <Mail className="size-3.5" strokeWidth={1.5} />
                  {SITE.salesEmail}
                </a>
              </div>

              <div className="border-t border-line pt-6">
                <p className="label-mono">Response time</p>
                <p className="mt-2 flex items-start gap-2 text-sm leading-relaxed text-ink-soft">
                  <Clock3 className="mt-0.5 size-3.5 shrink-0" strokeWidth={1.5} />
                  Within one business day, Monday to Friday. Security reports are triaged
                  first.
                </p>
              </div>

              <div className="border-t border-line pt-6">
                <p className="label-mono">Helpful context</p>
                <ul className="mt-2 space-y-2 text-sm leading-relaxed text-ink-soft">
                  <li>Which platforms you run today.</li>
                  <li>Whether you have a Meta app and business verification.</li>
                  <li>Team size and how many accounts you manage.</li>
                  <li>What currently breaks in your workflow.</li>
                </ul>
              </div>

              <div className="border-t border-line pt-6">
                <p className="label-mono">Security</p>
                <p className="mt-2 flex items-start gap-2 text-sm leading-relaxed text-ink-soft">
                  <ShieldAlert className="mt-0.5 size-3.5 shrink-0" strokeWidth={1.5} />
                  Report a vulnerability to security@versz.app. Please do not include live
                  access tokens or customer data in the first message.
                </p>
              </div>
            </div>
          </aside>

          <div className="px-5 py-10 sm:px-8 lg:col-span-8 lg:py-14">
            <Section className="border-t-0 p-0">
              <h2 className="font-display text-xl font-medium tracking-tight">
                Compose a message
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
                The form prepares an email in your own client so nothing is stored by us
                before you send it.
              </p>
              <div className="mt-6">
                <ContactForm />
              </div>
            </Section>
          </div>
        </div>
      </Container>
    </>
  );
}
