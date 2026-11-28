"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Check, Loader2, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteWorkspaceAction, updateWorkspaceAction } from "@/modules/workspaces/actions";
import { TIMEZONES } from "@/modules/workspaces/validation";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input, NativeSelect, Textarea } from "@/components/ui/input";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const LOCALES = [
  { value: "en", label: "English (default)" },
  { value: "en-GB", label: "English (United Kingdom)" },
  { value: "en-US", label: "English (United States)" },
  { value: "de", label: "German" },
  { value: "es", label: "Spanish" },
  { value: "fr", label: "French" },
];

export function WorkspaceSettingsForm({
  workspace,
  canUpdate,
}: {
  workspace: {
    name: string;
    description: string;
    timezone: string;
    slug: string;
  };
  canUpdate: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [name, setName] = useState(workspace.name);
  const [description, setDescription] = useState(workspace.description);
  const [timezone, setTimezone] = useState(workspace.timezone);
  const [locale, setLocale] = useState("en");
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [saved, setSaved] = useState(false);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setFieldErrors({});
    setSaved(false);

    startTransition(async () => {
      const result = await updateWorkspaceAction({ name, description, timezone, locale });
      if (!result.ok) {
        setError(result.error);
        setFieldErrors(result.fieldErrors ?? {});
        return;
      }
      setSaved(true);
      toast.success(result.message ?? "Workspace settings saved.");
      router.refresh();
    });
  }

  return (
    <form onSubmit={submit} className="space-y-5" noValidate>
      <Field label="Workspace name" htmlFor="settings-name" error={fieldErrors.name?.[0]}>
        <Input
          id="settings-name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          maxLength={64}
          disabled={!canUpdate}
          required
        />
      </Field>

      <Field
        label="Description"
        htmlFor="settings-description"
        optional
        hint="Shown to teammates in the workspace switcher and settings. 280 characters."
        error={fieldErrors.description?.[0]}
      >
        <Textarea
          id="settings-description"
          rows={3}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          maxLength={280}
          disabled={!canUpdate}
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Timezone"
          htmlFor="settings-timezone"
          hint="Recorded now. Scheduling and report boundaries will use it when those modules ship."
          error={fieldErrors.timezone?.[0]}
        >
          <NativeSelect
            id="settings-timezone"
            value={timezone}
            onChange={(event) => setTimezone(event.target.value)}
            disabled={!canUpdate}
          >
            {TIMEZONES.map((zone) => (
              <option key={zone} value={zone}>
                {zone.replace("_", " ")}
              </option>
            ))}
          </NativeSelect>
        </Field>

        <Field
          label="Locale"
          htmlFor="settings-locale"
          hint="Stored on the workspace. Interface dates currently render in UTC with en-GB formatting."
          error={fieldErrors.locale?.[0]}
        >
          <NativeSelect
            id="settings-locale"
            value={locale}
            onChange={(event) => setLocale(event.target.value)}
            disabled={!canUpdate}
          >
            {LOCALES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </NativeSelect>
        </Field>
      </div>

      <div className="border-t border-line pt-4">
        <p className="label-mono">Workspace handle</p>
        <p className="mt-1 flex items-center gap-2">
          <span className="border border-line bg-canvas-deep px-2 py-1 font-mono text-xs text-ink">
            @{workspace.slug}
          </span>
          <span className="text-xs text-ink-faint">
            Handles are permanent in this build; changing them would break invitation links.
          </span>
        </p>
      </div>

      {error ? (
        <div className="flex items-start gap-2 border border-danger/30 bg-danger-soft px-3 py-2.5">
          <AlertCircle className="mt-0.5 size-3.5 shrink-0 text-danger" strokeWidth={2} />
          <p className="text-xs leading-relaxed text-danger">{error}</p>
        </div>
      ) : null}

      {!canUpdate ? (
        <p className="border border-line bg-canvas-deep px-3 py-2.5 text-xs leading-relaxed text-ink-soft">
          Your role can view these settings but not change them. Ask an owner or admin.
        </p>
      ) : (
        <div className="flex flex-wrap items-center gap-3 border-t border-line pt-4">
          <Button type="submit" disabled={pending || !canUpdate}>
            {pending ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
            Save changes
          </Button>
          {saved ? (
            <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-success">
              <Check className="size-3" strokeWidth={2.5} /> Saved
            </span>
          ) : null}
        </div>
      )}
    </form>
  );
}

export function DeleteWorkspaceDialog({
  workspaceId,
  workspaceName,
  workspaceSlug,
}: {
  workspaceId: string;
  workspaceName: string;
  workspaceSlug: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const matches = confirmation.trim() === workspaceSlug;

  function remove() {
    if (!matches) return;
    setError(null);
    startTransition(async () => {
      const result = await deleteWorkspaceAction({ workspaceId });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setOpen(false);
      toast.success(result.message ?? "Workspace deleted.");
      router.replace("/app");
      router.refresh();
    });
  }

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <Button variant="danger" size="sm">
          <Trash2 className="size-3.5" /> Delete workspace
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete {workspaceName}?</AlertDialogTitle>
          <AlertDialogDescription>
            The workspace is soft-deleted immediately and disappears from every member’s
            switcher. This cannot be undone from the interface. Type the workspace handle to
            confirm.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className="space-y-2 px-5 py-4">
          <label htmlFor="delete-confirmation" className="label-mono">
            Workspace handle
          </label>
          <Input
            id="delete-confirmation"
            value={confirmation}
            onChange={(event) => setConfirmation(event.target.value)}
            placeholder={workspaceSlug}
            autoComplete="off"
          />
          {error ? (
            <p className="text-xs leading-relaxed text-danger">{error}</p>
          ) : (
            <p className="text-xs leading-relaxed text-ink-faint">
              Expected: <span className="font-mono text-ink">{workspaceSlug}</span>
            </p>
          )}
        </div>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending} onClick={() => setConfirmation("")}>
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            destructive
            disabled={!matches || pending}
            onClick={(event) => {
              event.preventDefault();
              remove();
            }}
          >
            {pending ? <Loader2 className="size-4 animate-spin" /> : null}
            Delete workspace
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
