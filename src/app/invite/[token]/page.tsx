import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, Mail, ShieldAlert } from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import { AcceptInviteButton } from "@/components/auth/accept-invite";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { roleDefinition } from "@/server/permissions";
import { getSession } from "@/server/auth/session";
import { findInvitationByToken } from "@/modules/workspaces/invitations";
import { Button } from "@/components/ui/button";
import { initials } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export const metadata: Metadata = {
  title: "Accept invitation",
  description: "Join a VERSZ workspace from an invitation link.",
};

export default async function InvitePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const session = await getSession();
  const invitation = await findInvitationByToken(token).catch(() => null);

  if (!invitation) {
    return (
      <AuthShell>
        <div className="space-y-5">
          <div>
            <p className="label-mono">Invitation</p>
            <h1 className="mt-3 font-display text-3xl font-medium tracking-tight">
              This link is not valid.
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">
              The invitation may have been revoked, already used, or the link is incomplete.
              Ask the person who invited you to send a new one.
            </p>
          </div>
          <div className="border border-line bg-canvas-deep px-3 py-2.5">
            <p className="flex items-start gap-2 text-xs leading-relaxed text-ink-soft">
              <ShieldAlert className="mt-0.5 size-3.5 shrink-0" strokeWidth={1.5} />
              Invitation tokens are single-use and are never stored in plaintext.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/login">Sign in</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/contact">Contact support</Link>
            </Button>
          </div>
        </div>
      </AuthShell>
    );
  }

  const expired = invitation.expiresAt.getTime() < Date.now(); // eslint-disable-line react-hooks/purity
  const used = invitation.status !== "pending";
  const role = roleDefinition(invitation.roleKey);

  if (expired || used) {
    return (
      <AuthShell>
        <div className="space-y-5">
          <div>
            <p className="label-mono">Invitation</p>
            <h1 className="mt-3 font-display text-3xl font-medium tracking-tight">
              This invitation can no longer be used.
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">
              {used
                ? "It has already been accepted or revoked."
                : "It expired on the listed date. Ask an admin to send a new invitation."}
            </p>
          </div>
          <div className="border border-line bg-surface p-4">
            <div className="flex items-center gap-2">
              <span className="flex size-7 items-center justify-center border border-ink bg-ink font-mono text-[10px] uppercase text-canvas">
                {initials(invitation.workspaceName)}
              </span>
              <div>
                <p className="text-sm font-medium text-ink">{invitation.workspaceName}</p>
                <p className="font-mono text-[10px] uppercase tracking-wider text-ink-faint">
                  @{invitation.workspaceSlug}
                </p>
              </div>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-ink-soft">
              Role on acceptance: <span className="font-medium text-ink">{role.name}</span>
            </p>
            <p className="mt-1 font-mono text-[10px] text-ink-faint">
              Expired {invitation.expiresAt.toLocaleDateString()}
            </p>
          </div>
          <Button asChild size="lg" variant="outline">
            <Link href="/login">Sign in to an existing workspace</Link>
          </Button>
        </div>
      </AuthShell>
    );
  }

  if (!session) {
    const next = `/invite/${token}`;
    return (
      <AuthShell>
        <div className="space-y-5">
          <div>
            <p className="label-mono">Invitation</p>
            <h1 className="mt-3 font-display text-3xl font-medium tracking-tight">
              You have been invited to {invitation.workspaceName}.
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">
              The invitation was sent to{" "}
              <span className="font-medium text-ink">{invitation.email}</span> with the role{" "}
              <span className="font-medium text-ink">{role.name}</span>. Sign in with that
              address, or create an account first, to accept it.
            </p>
          </div>

          <div className="border border-line bg-surface p-4">
            <div className="flex items-center gap-2">
              <span className="flex size-7 items-center justify-center border border-ink bg-ink font-mono text-[10px] uppercase text-canvas">
                {initials(invitation.workspaceName)}
              </span>
              <div>
                <p className="text-sm font-medium text-ink">{invitation.workspaceName}</p>
                <p className="font-mono text-[10px] uppercase tracking-wider text-ink-faint">
                  @{invitation.workspaceSlug} · {role.name}
                </p>
              </div>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-ink-faint">
              Expires {invitation.expiresAt.toLocaleDateString()}.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href={`/login?next=${encodeURIComponent(next)}`}>
                Sign in <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href={`/signup?next=${encodeURIComponent(next)}`}>Create account</Link>
            </Button>
          </div>

          <p className="border-t border-line pt-4 text-xs leading-relaxed text-ink-faint">
            <Mail className="mr-1 inline size-3" strokeWidth={1.5} />
            The invitation must be accepted from the invited email address.
          </p>
        </div>
      </AuthShell>
    );
  }

  const emailMatches = session.user.email.toLowerCase() === invitation.email.toLowerCase();

  if (!emailMatches) {
    return (
      <AuthShell>
        <div className="space-y-5">
          <div>
            <p className="label-mono">Invitation</p>
            <h1 className="mt-3 font-display text-3xl font-medium tracking-tight">
              Sign in with the invited account.
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">
              This invitation was sent to{" "}
              <span className="font-medium text-ink">{invitation.email}</span>. You are
              currently signed in as{" "}
              <span className="font-medium text-ink">{session.user.email}</span>. Switch
              accounts to accept it.
            </p>
          </div>

          <div className="flex items-center gap-2.5 border border-line bg-surface p-3">
            <Avatar className="size-7">
              <AvatarFallback>{initials(session.user.name)}</AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-ink">{session.user.name}</p>
              <p className="truncate font-mono text-[10px] text-ink-faint">
                {session.user.email}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <SignOutButton
              redirectTo={`/login?next=${encodeURIComponent(`/invite/${token}`)}`}
              className="border border-line-strong px-3 py-2"
            >
              Sign in with a different account
            </SignOutButton>
            <Button asChild size="lg" variant="outline">
              <Link href="/app">Back to workspace</Link>
            </Button>
          </div>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell>
      <div className="space-y-5">
        <div>
          <p className="label-mono">Invitation</p>
          <h1 className="mt-3 font-display text-3xl font-medium tracking-tight">
            Join {invitation.workspaceName}.
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">
            You are accepting this invitation as{" "}
            <span className="font-medium text-ink">{session.user.email}</span>. You will join
            as <span className="font-medium text-ink">{role.name}</span>.
          </p>
        </div>

        <div className="border border-line bg-surface p-4">
          <div className="flex items-center gap-2">
            <span className="flex size-7 items-center justify-center border border-ink bg-ink font-mono text-[10px] uppercase text-canvas">
              {initials(invitation.workspaceName)}
            </span>
            <div>
              <p className="text-sm font-medium text-ink">{invitation.workspaceName}</p>
              <p className="font-mono text-[10px] uppercase tracking-wider text-ink-faint">
                @{invitation.workspaceSlug} · {role.name}
              </p>
            </div>
          </div>
          <ul className="mt-3 space-y-1.5 border-t border-line pt-3 text-xs text-ink-soft">
            {role.capabilities.slice(0, 5).map((capability) => (
              <li key={capability} className="flex items-center gap-2">
                <Check className="size-3 text-success" strokeWidth={2.5} />
                {capability}
              </li>
            ))}
          </ul>
          <p className="mt-3 font-mono text-[10px] text-ink-faint">
            Expires {invitation.expiresAt.toLocaleDateString()}.
          </p>
        </div>

        <AcceptInviteButton token={token} />

        <p className="border-t border-line pt-4 text-xs leading-relaxed text-ink-faint">
          Accepting adds you to the workspace and switches your active workspace to it.
        </p>
      </div>
    </AuthShell>
  );
}
