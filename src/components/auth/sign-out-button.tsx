"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { authClient } from "@/lib/auth/client";
import { cn } from "@/lib/utils";

export function SignOutButton({
  className,
  children,
  redirectTo = "/",
}: {
  className?: string;
  children?: React.ReactNode;
  redirectTo?: string;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function signOut() {
    setPending(true);
    await authClient.signOut();
    router.replace(redirectTo);
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={signOut}
      disabled={pending}
      className={cn(
        "flex w-full items-center gap-2 px-2.5 py-2 text-left text-sm text-ink transition-colors hover:bg-canvas-deep disabled:opacity-50",
        className,
      )}
    >
      <LogOut className="size-3.5" strokeWidth={1.5} />
      {children ?? (pending ? "Signing out…" : "Sign out")}
    </button>
  );
}
