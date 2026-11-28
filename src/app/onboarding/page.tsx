import type { Metadata } from "next";
import Link from "next/link";
import { Check } from "lucide-react";
import { requireSession } from "@/server/workspaces/context";
import { OnboardingForm } from "@/components/onboarding/onboarding-form";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { Wordmark } from "@/components/ui/logo";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { initials } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Create workspace",
  description: "Name your VERSZ workspace and set its operating timezone.",
};

const STEPS = [
  { index: "01", label: "Account", state: "done" as const, detail: "Identity and session" },
  { index: "02", label: "Workspace", state: "current" as const, detail: "Name, handle, timezone" },
  { index: "03", label: "Invite team", state: "next" as const, detail: "Optional — do it later" },
];

export default async function OnboardingPage() {
  const context = await requireSession();

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <header className="border-b border-line">
        <div className="mx-auto flex h-16 w-full max-w-[1200px] items-center justify-between gap-4 border-x border-line px-5 sm:px-8">
          <Link href="/" aria-label="VERSZ home">
            <Wordmark />
          </Link>
          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 sm:flex">
              <Avatar className="size-7">
                <AvatarFallback>{initials(context.user.name)}</AvatarFallback>
              </Avatar>
              <div className="leading-tight">
                <p className="text-xs font-medium text-ink">{context.user.name}</p>
                <p className="font-mono text-[10px] text-ink-faint">{context.user.email}</p>
              </div>
            </div>
            <SignOutButton className="w-auto border border-line-strong px-2.5 py-1.5" />
          </div>
        </div>
      </header>

      <main id="main" className="flex-1">
        <div className="mx-auto w-full max-w-[1200px] border-x border-line">
          <div className="grid lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
            <aside className="border-b border-line bg-canvas-deep/40 px-5 py-10 sm:px-8 lg:border-b-0 lg:border-r lg:py-16">
              <p className="label-mono">Setup</p>
              <h1 className="mt-3 font-display text-3xl font-medium tracking-tight">
                Create your workspace.
              </h1>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-ink-soft">
                A workspace holds the connected accounts, team, contacts and automations for
                one business. You can create more later.
              </p>

              <ol className="mt-8 space-y-0 border-t border-line">
                {STEPS.map((step) => (
                  <li
                    key={step.index}
                    className="flex gap-3 border-b border-line py-4 last:border-b-0"
                  >
                    <span
                      className={
                        step.state === "done"
                          ? "flex size-6 shrink-0 items-center justify-center border border-success bg-success text-white"
                          : step.state === "current"
                            ? "flex size-6 shrink-0 items-center justify-center border border-ink bg-ink font-mono text-[10px] text-canvas"
                            : "flex size-6 shrink-0 items-center justify-center border border-line-strong font-mono text-[10px] text-ink-faint"
                      }
                    >
                      {step.state === "done" ? (
                        <Check className="size-3" strokeWidth={3} />
                      ) : (
                        step.index
                      )}
                    </span>
                    <div>
                      <p
                        className={
                          step.state === "next"
                            ? "text-sm text-ink-faint"
                            : "text-sm font-medium text-ink"
                        }
                      >
                        {step.label}
                      </p>
                      <p className="mt-0.5 text-xs text-ink-soft">{step.detail}</p>
                    </div>
                  </li>
                ))}
              </ol>

              {context.workspaces.length > 0 ? (
                <div className="mt-8 border border-line-strong bg-surface p-4">
                  <p className="label-mono-strong">Existing workspaces</p>
                  <ul className="mt-2 space-y-1">
                    {context.workspaces.map((workspace) => (
                      <li key={workspace.id} className="flex items-center justify-between gap-2">
                        <span className="truncate text-xs text-ink">{workspace.name}</span>
                        <span className="font-mono text-[10px] text-ink-faint">
                          @{workspace.slug}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <Button asChild variant="outline" size="sm" className="mt-3 w-full">
                    <Link href="/app">Continue to workspace</Link>
                  </Button>
                </div>
              ) : null}
            </aside>

            <div className="px-5 py-10 sm:px-8 lg:py-16">
              <div className="max-w-md">
                <p className="label-mono">Step 02 / 03</p>
                <h2 className="mt-2 font-display text-xl font-medium tracking-tight">
                  Workspace details
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
                  Everything here can be changed later in Settings.
                </p>

                <div className="mt-8">
                  <OnboardingForm defaultTimezone="UTC" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-line px-5 py-3 sm:px-8">
        <div className="mx-auto flex w-full max-w-[1200px] items-center justify-between border-x border-line px-5 sm:px-8">
          <span className="label-mono">© {new Date().getFullYear()} VERSZ</span>
          <span className="label-mono">Step 2 of 3</span>
        </div>
      </footer>
    </div>
  );
}
