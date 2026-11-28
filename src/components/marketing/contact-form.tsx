"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Check, Copy, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input, NativeSelect, Textarea } from "@/components/ui/input";

const contactSchema = z.object({
  name: z.string().trim().min(2, "Tell us your name."),
  email: z.string().trim().toLowerCase().email("Enter a valid email address."),
  company: z.string().trim().max(80).optional().or(z.literal("")),
  topic: z.enum(["Support", "Sales", "Partnership", "Security"]),
  message: z.string().trim().min(20, "Give us at least a sentence of context.").max(2000),
});

type ContactValues = z.infer<typeof contactSchema>;

const DESTINATIONS: Record<ContactValues["topic"], string> = {
  Support: "support@versz.app",
  Sales: "hello@versz.app",
  Partnership: "hello@versz.app",
  Security: "security@versz.app",
};

export function ContactForm() {
  const [draft, setDraft] = useState<{ href: string; to: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { topic: "Support" },
  });

  function onSubmit(values: ContactValues) {
    const to = DESTINATIONS[values.topic];
    const subject = `[${values.topic}] ${values.name}${values.company ? ` · ${values.company}` : ""}`;
    const body = [
      `Name: ${values.name}`,
      `Email: ${values.email}`,
      values.company ? `Company: ${values.company}` : null,
      `Topic: ${values.topic}`,
      "",
      values.message,
    ]
      .filter((line) => line !== null)
      .join("\n");

    const href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setDraft({ href, to });
    // eslint-disable-next-line react-hooks/immutability
    window.location.href = href;
  }

  async function copyDraft() {
    if (!draft) return;
    await navigator.clipboard.writeText(draft.href);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Name" htmlFor="contact-name" error={errors.name?.message}>
          <Input id="contact-name" autoComplete="name" {...register("name")} aria-invalid={Boolean(errors.name)} />
        </Field>
        <Field label="Email" htmlFor="contact-email" error={errors.email?.message}>
          <Input
            id="contact-email"
            type="email"
            autoComplete="email"
            {...register("email")}
            aria-invalid={Boolean(errors.email)}
          />
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Company" htmlFor="contact-company" optional error={errors.company?.message}>
          <Input id="contact-company" autoComplete="organization" {...register("company")} />
        </Field>
        <Field label="Topic" htmlFor="contact-topic" error={errors.topic?.message}>
          <NativeSelect id="contact-topic" {...register("topic")}>
            <option value="Support">Product support</option>
            <option value="Sales">Plans and sales</option>
            <option value="Partnership">Partnership</option>
            <option value="Security">Security report</option>
          </NativeSelect>
        </Field>
      </div>

      <Field
        label="Message"
        htmlFor="contact-message"
        hint="Tell us what you are running today, what you have connected, and what you need to solve."
        error={errors.message?.message}
      >
        <Textarea
          id="contact-message"
          rows={6}
          {...register("message")}
          aria-invalid={Boolean(errors.message)}
        />
      </Field>

      <div className="flex flex-wrap items-center gap-3 border-t border-line pt-4">
        <Button type="submit">
          <Mail className="size-4" /> Compose email
        </Button>
        <p className="text-xs leading-relaxed text-ink-soft">
          This opens your email client with the message prepared. Nothing is submitted to a
          server.
        </p>
      </div>

      {draft ? (
        <div
          role="status"
          className="border border-success/30 bg-success-soft p-4"
        >
          <div className="flex items-start gap-2">
            <Check className="mt-0.5 size-4 shrink-0 text-success" strokeWidth={2} />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-ink">
                Draft created for {draft.to}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                If your email client did not open, copy the prepared message and send it
                manually.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button type="button" size="sm" variant="outline" onClick={copyDraft}>
                  {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                  {copied ? "Copied" : "Copy email content"}
                </Button>
                <Button asChild size="sm" variant="ghost">
                  <a href={draft.href}>Open email client</a>
                </Button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </form>
  );
}
