"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  AlertCircle,
  Check,
  Copy,
  Loader2,
  Mail,
  MoreHorizontal,
  ShieldAlert,
  Trash2,
  UserPlus,
} from "lucide-react";
import { toast } from "sonner";
import {
  inviteMemberAction,
  removeMemberAction,
  revokeInvitationAction,
  updateMemberRoleAction,
} from "@/modules/workspaces/actions";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input, NativeSelect } from "@/components/ui/input";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { cn } from "@/lib/utils";

export type AssignableRole = { key: string; name: string; description: string };

const inviteSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address."),
  roleKey: z.string().min(1, "Choose a role."),
});

type InviteValues = z.infer<typeof inviteSchema>;

export function InviteMemberDialog({
  roles,
  defaultOpen = false,
}: {
  roles: AssignableRole[];
  defaultOpen?: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(defaultOpen);
  const [pending, startTransition] = useTransition();
  const [inviteUrl, setInviteUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<InviteValues>({
    resolver: zodResolver(inviteSchema),
    defaultValues: { roleKey: roles[0]?.key ?? "agent" },
  });

  function onSubmit(values: InviteValues) {
    setServerError(null);
    startTransition(async () => {
      const result = await inviteMemberAction(values);
      if (!result.ok) {
        setServerError(result.error);
        return;
      }
      setInviteUrl(result.data?.inviteUrl ?? null);
      toast.success(result.message ?? "Invitation created.");
      reset({ email: "", roleKey: roles[0]?.key ?? "agent" });
      router.refresh();
    });
  }

  async function copyLink() {
    if (!inviteUrl) return;
    await navigator.clipboard.writeText(inviteUrl);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  function onOpenChange(next: boolean) {
    setOpen(next);
    if (!next) {
      setInviteUrl(null);
      setServerError(null);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button size="sm">
          <UserPlus className="size-3.5" /> Invite teammate
        </Button>
      </DialogTrigger>
      <DialogContent size="md">
        <DialogHeader>
          <DialogTitle>Invite a teammate</DialogTitle>
          <DialogDescription>
            Creates a single-use invitation link. Email delivery is not configured in this
            build, so share the link directly with the person.
          </DialogDescription>
        </DialogHeader>

        {inviteUrl ? (
          <DialogBody className="space-y-4">
            <div className="flex items-start gap-2 border border-success/30 bg-success-soft px-3 py-2.5">
              <Check className="mt-0.5 size-3.5 shrink-0 text-success" strokeWidth={2} />
              <p className="text-xs leading-relaxed text-ink">
                Invitation created. This link is shown once and cannot be recovered — revoke it
                and create a new one if you lose it.
              </p>
            </div>
            <div>
              <p className="label-mono">Invitation link</p>
              <div className="mt-1.5 flex items-stretch">
                <input
                  readOnly
                  value={inviteUrl}
                  onFocus={(event) => event.currentTarget.select()}
                  className="h-9 min-w-0 flex-1 border border-r-0 border-line-strong bg-canvas px-2 font-mono text-[11px] text-ink"
                  aria-label="Invitation link"
                />
                <Button type="button" variant="outline" size="sm" onClick={copyLink} className="h-9">
                  {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                  {copied ? "Copied" : "Copy"}
                </Button>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-ink-faint">
              The recipient must sign in with the invited email address to accept.
            </p>
          </DialogBody>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <DialogBody className="space-y-4">
              <Field label="Email address" htmlFor="invite-email" error={errors.email?.message}>
                <Input
                  id="invite-email"
                  type="email"
                  autoComplete="email"
                  placeholder="teammate@company.com"
                  aria-invalid={Boolean(errors.email)}
                  {...register("email")}
                />
              </Field>

              <Field
                label="Role"
                htmlFor="invite-role"
                hint="Roles decide capabilities on the server. You can change this later."
                error={errors.roleKey?.message}
              >
                <NativeSelect id="invite-role" {...register("roleKey")}>
                  {roles.map((role) => (
                    <option key={role.key} value={role.key}>
                      {role.name} — {role.description}
                    </option>
                  ))}
                </NativeSelect>
              </Field>

              {serverError ? (
                <div className="flex items-start gap-2 border border-danger/30 bg-danger-soft px-3 py-2.5">
                  <AlertCircle className="mt-0.5 size-3.5 shrink-0 text-danger" strokeWidth={2} />
                  <p className="text-xs leading-relaxed text-danger">{serverError}</p>
                </div>
              ) : null}

              <p className="flex items-start gap-2 border-t border-line pt-3 text-xs leading-relaxed text-ink-faint">
                <Mail className="mt-0.5 size-3.5 shrink-0" strokeWidth={1.5} />
                Invitations expire after 7 days. Accepting requires an account with the invited
                email address.
              </p>
            </DialogBody>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={pending}>
                {pending ? <Loader2 className="size-4 animate-spin" /> : <UserPlus className="size-4" />}
                Create invitation
              </Button>
            </DialogFooter>
          </form>
        )}

        {inviteUrl ? (
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Done
            </Button>
          </DialogFooter>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

export function MemberRowActions({
  memberId,
  memberName,
  currentRole,
  roles,
  canChangeRole,
  canRemove,
}: {
  memberId: string;
  memberName: string;
  currentRole: string;
  roles: AssignableRole[];
  canChangeRole: boolean;
  canRemove: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [confirmRemove, setConfirmRemove] = useState(false);

  function changeRole(roleKey: string) {
    if (roleKey === currentRole) return;
    startTransition(async () => {
      const result = await updateMemberRoleAction({ memberId, roleKey });
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? "Role updated.");
      router.refresh();
    });
  }

  function remove() {
    startTransition(async () => {
      const result = await removeMemberAction({ memberId });
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      setConfirmRemove(false);
      toast.success(result.message ?? "Member removed.");
      router.refresh();
    });
  }

  if (!canChangeRole && !canRemove) {
    return <span className="font-mono text-[10px] uppercase tracking-wider text-ink-faint">—</span>;
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="sm" aria-label={`Actions for ${memberName}`} disabled={pending}>
            {pending ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <MoreHorizontal className="size-3.5" />
            )}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          {canChangeRole ? (
            <>
              <DropdownMenuLabel>Change role</DropdownMenuLabel>
              {roles.map((role) => (
                <DropdownMenuItem
                  key={role.key}
                  onSelect={() => changeRole(role.key)}
                  className={cn(role.key === currentRole && "bg-canvas-deep")}
                >
                  <span className="flex size-3.5 items-center justify-center">
                    {role.key === currentRole ? <Check className="size-3" strokeWidth={2.5} /> : null}
                  </span>
                  <span className="flex-1">
                    <span className="block text-xs font-medium text-ink">{role.name}</span>
                    <span className="block text-[10px] text-ink-faint">{role.description}</span>
                  </span>
                </DropdownMenuItem>
              ))}
            </>
          ) : null}
          {canChangeRole && canRemove ? <DropdownMenuSeparator /> : null}
          {canRemove ? (
            <DropdownMenuItem
              onSelect={() => setConfirmRemove(true)}
              className="text-danger focus:bg-danger-soft"
            >
              <Trash2 className="size-3.5" />
              Remove from workspace
            </DropdownMenuItem>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog open={confirmRemove} onOpenChange={setConfirmRemove}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove {memberName}?</AlertDialogTitle>
            <AlertDialogDescription>
              They lose access to this workspace immediately. Content and records they created
              stay in the workspace. Their personal account is not deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              destructive
              disabled={pending}
              onClick={(event) => {
                event.preventDefault();
                remove();
              }}
            >
              {pending ? <Loader2 className="size-4 animate-spin" /> : null}
              Remove member
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

export function RevokeInvitationButton({
  invitationId,
  email,
}: {
  invitationId: string;
  email: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  function revoke() {
    startTransition(async () => {
      const result = await revokeInvitationAction({ memberId: invitationId });
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      setOpen(false);
      toast.success(result.message ?? "Invitation revoked.");
      router.refresh();
    });
  }

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <Button variant="ghost" size="sm">
          <ShieldAlert className="size-3.5" /> Revoke
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Revoke the invitation for {email}?</AlertDialogTitle>
          <AlertDialogDescription>
            The link stops working immediately. You can create a new invitation afterwards.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            destructive
            disabled={pending}
            onClick={(event) => {
              event.preventDefault();
              revoke();
            }}
          >
            {pending ? <Loader2 className="size-4 animate-spin" /> : null}
            Revoke invitation
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
