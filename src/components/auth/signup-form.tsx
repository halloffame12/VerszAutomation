"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AlertCircle, ArrowRight, Loader2 } from "lucide-react";
import { authClient } from "@/lib/auth/client";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Eyebrow } from "@/components/marketing/section";

const schema = z
  .object({
    name: z.string().trim().min(2, "Tell us your name.").max(80),
    email: z.string().trim().toLowerCase().email("Enter a valid email address."),
    password: z
      .string()
      .min(10, "Use at least 10 characters.")
      .max(128, "Keep the password under 128 characters."),
    confirmPassword: z.string(),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match.",
  });

type Values = z.infer<typeof schema>;

export function SignupForm({ next }: { next?: string }) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema) });

  async function onSubmit(values: Values) {
    setServerError(null);
    const { error } = await authClient.signUp.email({
      name: values.name,
      email: values.email,
      password: values.password,
    });

    if (error) {
      setServerError(
        error.status === 422 || error.status === 409
          ? "An account with that email already exists. Try signing in instead."
          : error.status === 429
            ? "Too many attempts. Wait a minute before trying again."
            : (error.message ?? "Could not create the account. Try again."),
      );
      return;
    }

    const destination =
      next && next.startsWith("/") && !next.startsWith("//") ? next : "/onboarding";
    router.replace(destination);
    router.refresh();
  }

  return (
    <div>
      <Eyebrow>Create account</Eyebrow>
      <h1 className="mt-3 font-display text-3xl font-medium tracking-tight">
        Start with a workspace.
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-ink-soft">
        One account can belong to several workspaces. You will name your first one next.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-4" noValidate>
        <Field label="Full name" htmlFor="name" error={errors.name?.message}>
          <Input
            id="name"
            autoComplete="name"
            placeholder="Amelia Hart"
            aria-invalid={Boolean(errors.name)}
            {...register("name")}
          />
        </Field>

        <Field label="Work email" htmlFor="email" error={errors.email?.message}>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            aria-invalid={Boolean(errors.email)}
            {...register("email")}
          />
        </Field>

        <Field
          label="Password"
          htmlFor="password"
          hint="At least 10 characters. Length beats complexity."
          error={errors.password?.message}
        >
          <Input
            id="password"
            type="password"
            autoComplete="new-password"
            aria-invalid={Boolean(errors.password)}
            {...register("password")}
          />
        </Field>

        <Field
          label="Confirm password"
          htmlFor="confirmPassword"
          error={errors.confirmPassword?.message}
        >
          <Input
            id="confirmPassword"
            type="password"
            autoComplete="new-password"
            aria-invalid={Boolean(errors.confirmPassword)}
            {...register("confirmPassword")}
          />
        </Field>

        {serverError ? (
          <div
            role="alert"
            className="flex items-start gap-2 border border-danger/30 bg-danger-soft px-3 py-2.5"
          >
            <AlertCircle className="mt-0.5 size-3.5 shrink-0 text-danger" strokeWidth={2} />
            <p className="text-xs leading-relaxed text-danger">{serverError}</p>
          </div>
        ) : null}

        <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 className="size-4 animate-spin" /> Creating account
            </>
          ) : (
            <>
              Create account <ArrowRight className="size-4" />
            </>
          )}
        </Button>

        <p className="text-xs leading-relaxed text-ink-faint">
          By creating an account you agree to the{" "}
          <Link href="/legal/terms" className="underline decoration-line-strong underline-offset-2 hover:text-ink">
            terms
          </Link>{" "}
          and{" "}
          <Link href="/legal/privacy" className="underline decoration-line-strong underline-offset-2 hover:text-ink">
            privacy policy
          </Link>
          . No card required.
        </p>
      </form>

      <p className="mt-6 border-t border-line pt-5 text-sm text-ink-soft">
        Already have an account?{" "}
        <Link
          href={next ? `/login?next=${encodeURIComponent(next)}` : "/login"}
          className="font-medium text-ink underline decoration-line-strong underline-offset-4 hover:decoration-ink"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
