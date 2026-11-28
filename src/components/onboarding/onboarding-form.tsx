"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowRight, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { createWorkspaceAction } from "@/modules/workspaces/actions";
import { TIMEZONES } from "@/modules/workspaces/validation";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input, NativeSelect } from "@/components/ui/input";
import { slugify } from "@/lib/utils";

export function OnboardingForm({ defaultTimezone }: { defaultTimezone: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [timezone, setTimezone] = useState(defaultTimezone);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  const derivedSlug = useMemo(() => slugify(name), [name]);
  const effectiveSlug = slugTouched ? slug : derivedSlug;

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setFieldErrors({});

    startTransition(async () => {
      const result = await createWorkspaceAction({
        name,
        slug: effectiveSlug || undefined,
        timezone,
      });

      if (!result.ok) {
        setError(result.error);
        setFieldErrors(result.fieldErrors ?? {});
        return;
      }

      toast.success(result.message ?? "Workspace created.");
      router.replace("/app");
      router.refresh();
    });
  }

  return (
    <form onSubmit={submit} className="space-y-5" noValidate>
      <Field
        label="Business or workspace name"
        htmlFor="workspace-name"
        error={fieldErrors.name?.[0]}
        hint="This is what your team sees in the workspace switcher."
      >
        <Input
          id="workspace-name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Hart & Sons"
          autoFocus
          required
          minLength={2}
          maxLength={64}
          aria-invalid={Boolean(fieldErrors.name)}
        />
      </Field>

      <Field
        label="Workspace handle"
        htmlFor="workspace-slug"
        error={fieldErrors.slug?.[0]}
        hint="Lowercase letters, numbers and hyphens. Must be unique across VERSZ."
      >
        <div className="flex items-stretch">
          <span className="flex items-center border border-r-0 border-line-strong bg-canvas-deep px-2.5 font-mono text-xs text-ink-faint">
            @
          </span>
          <Input
            id="workspace-slug"
            value={effectiveSlug}
            onChange={(event) => {
              setSlugTouched(true);
              setSlug(slugify(event.target.value));
            }}
            placeholder="hart-and-sons"
            className="border-l-0"
            aria-invalid={Boolean(fieldErrors.slug)}
          />
        </div>
      </Field>

      <Field
        label="Timezone"
        htmlFor="workspace-timezone"
        error={fieldErrors.timezone?.[0]}
        hint="Used for scheduling, business hours and report boundaries."
      >
        <NativeSelect
          id="workspace-timezone"
          value={timezone}
          onChange={(event) => setTimezone(event.target.value)}
        >
          {TIMEZONES.map((zone) => (
            <option key={zone} value={zone}>
              {zone.replace("_", " ")}
            </option>
          ))}
        </NativeSelect>
      </Field>

      {error ? (
        <div
          role="alert"
          className="flex items-start gap-2 border border-danger/30 bg-danger-soft px-3 py-2.5"
        >
          <AlertCircle className="mt-0.5 size-3.5 shrink-0 text-danger" strokeWidth={2} />
          <p className="text-xs leading-relaxed text-danger">{error}</p>
        </div>
      ) : null}

      <div className="border-t border-line pt-5">
        <Button type="submit" size="lg" className="w-full" disabled={pending || name.trim().length < 2}>
          {pending ? (
            <>
              <Loader2 className="size-4 animate-spin" /> Creating workspace
            </>
          ) : (
            <>
              Create workspace <ArrowRight className="size-4" />
            </>
          )}
        </Button>
        <p className="mt-3 text-center text-xs text-ink-faint">
          You can create more workspaces later from the workspace switcher.
        </p>
      </div>
    </form>
  );
}
