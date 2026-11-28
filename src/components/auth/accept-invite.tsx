"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowRight, Loader2 } from "lucide-react";
import { acceptInvitationAction } from "@/modules/workspaces/actions";
import { Button } from "@/components/ui/button";

export function AcceptInviteButton({ token }: { token: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function accept() {
    setError(null);
    startTransition(async () => {
      const result = await acceptInvitationAction(token);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      router.replace("/app");
      router.refresh();
    });
  }

  return (
    <div className="space-y-3">
      <Button size="lg" className="w-full" onClick={accept} disabled={pending}>
        {pending ? (
          <>
            <Loader2 className="size-4 animate-spin" /> Joining workspace
          </>
        ) : (
          <>
            Accept invitation <ArrowRight className="size-4" />
          </>
        )}
      </Button>
      {error ? (
        <div
          role="alert"
          className="flex items-start gap-2 border border-danger/30 bg-danger-soft px-3 py-2.5"
        >
          <AlertCircle className="mt-0.5 size-3.5 shrink-0 text-danger" strokeWidth={2} />
          <p className="text-xs leading-relaxed text-danger">{error}</p>
        </div>
      ) : null}
    </div>
  );
}
