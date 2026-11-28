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

const schema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
});

type Values = z.infer<typeof schema>;

export function LoginForm({ next }: { next?: string }) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema) });

  const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : "/app";

  async function onSubmit(values: Values) {
    setServerError(null);
    const { error } = await authClient.signIn.email({
      email: values.email,
      password: values.password,
    });

    if (error) {
      setServerError(
        error.status === 429
          ? "Too many attempts. Wait a minute before trying again."
          : "Those credentials did not match an account.",
      );
      return;
    }

    router.replace(safeNext);
    router.refresh();
  }

  return (
    <div>
      <Eyebrow>Account</Eyebrow>
      <h1 className="mt-3 font-display text-3xl font-medium tracking-tight">Welcome back.</h1>
      <p className="mt-2 text-sm leading-relaxed text-ink-soft">
        Sign in to your workspace. Sessions are HTTP-only and expire after 30 days.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-4" noValidate>
        <Field label="Email" htmlFor="email" error={errors.email?.message}>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            aria-invalid={Boolean(errors.email)}
            {...register("email")}
          />
        </Field>

        <Field label="Password" htmlFor="password" error={errors.password?.message}>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••••"
            aria-invalid={Boolean(errors.password)}
            {...register("password")}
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
              <Loader2 className="size-4 animate-spin" /> Signing in
            </>
          ) : (
            <>
              Sign in <ArrowRight className="size-4" />
            </>
          )}
        </Button>
      </form>

      <p className="mt-6 border-t border-line pt-5 text-sm text-ink-soft">
        New to VERSZ?{" "}
        <Link
          href={next ? `/signup?next=${encodeURIComponent(next)}` : "/signup"}
          className="font-medium text-ink underline decoration-line-strong underline-offset-4 hover:decoration-ink"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}
