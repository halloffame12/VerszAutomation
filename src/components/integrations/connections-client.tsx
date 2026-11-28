"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Activity,
  Check,
  Copy,
  KeyRound,
  Loader2,
  Plus,
  RefreshCw,
  Unplug,
} from "lucide-react";
import { toast } from "sonner";
import {
  disconnectAccountAction,
  syncAccountAction,
  getAccountDiagnosticsAction,
  connectManualWhatsAppAction,
} from "@/modules/integrations/actions";
import type { ConnectionDiagnostics } from "@/modules/integrations/core/interfaces";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/field";
import { Badge } from "@/components/ui/badge";

export function ConnectPlatformButton({
  platform,
  name,
  disabled,
}: {
  platform: "instagram" | "facebook" | "whatsapp";
  name: string;
  disabled?: boolean;
}) {
  if (disabled) {
    return (
      <Button type="button" variant="outline" size="sm" disabled>
        <Plus className="size-3.5" />
        Connect {name}
      </Button>
    );
  }

  return (
    <Button asChild variant="outline" size="sm">
      <a href={`/api/integrations/meta/connect?platform=${platform}`}>
        <Plus className="size-3.5" />
        Connect {name}
      </a>
    </Button>
  );
}

export function SyncAccountButton({ accountId }: { accountId: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function sync() {
    startTransition(async () => {
      const result = await syncAccountAction({ accountId });
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? "Account synchronized.");
      router.refresh();
    });
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      disabled={pending}
      onClick={sync}
      title="Synchronize account metadata"
    >
      <RefreshCw className={`size-3.5 ${pending ? "animate-spin" : ""}`} />
      Sync
    </Button>
  );
}

export function AccountDiagnosticsDialog({
  accountId,
  displayName,
}: {
  accountId: string;
  displayName: string;
}) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<ConnectionDiagnostics | null>(null);

  async function loadDiagnostics() {
    setLoading(true);
    const res = await getAccountDiagnosticsAction(accountId);
    setLoading(false);
    if (res.ok && res.data) {
      setData(res.data);
    } else {
      toast.error(!res.ok ? res.error : "Failed to load account diagnostics.");
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) loadDiagnostics();
      }}
    >
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" aria-label={`Diagnostics for ${displayName}`}>
          <Activity className="size-3.5" />
          Health
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Account Health & Diagnostics</DialogTitle>
          <DialogDescription>
            Live token verification and granted permission inspect for {displayName}.
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="size-6 animate-spin text-ink-soft" />
          </div>
        ) : data ? (
          <div className="space-y-4 py-2">
            <div className="flex items-center justify-between border border-line bg-canvas px-3 py-2">
              <span className="text-xs font-medium text-ink">Token Health</span>
              <Badge tone={data.tokenHealthy ? "success" : "danger"}>
                {data.tokenHealthy ? "Valid" : "Invalid / Expired"}
              </Badge>
            </div>

            <div className="space-y-1.5 text-xs text-ink-soft">
              <div className="flex justify-between">
                <span>Expiration</span>
                <span className="font-mono text-ink">
                  {data.tokenExpiresAt
                    ? new Date(data.tokenExpiresAt).toLocaleDateString()
                    : "No expiration (Long-lived / Page token)"}
                </span>
              </div>
              {data.daysUntilExpiration !== null && (
                <div className="flex justify-between">
                  <span>Days remaining</span>
                  <span className="font-mono text-ink">{data.daysUntilExpiration} days</span>
                </div>
              )}
            </div>

            <div>
              <p className="label-mono mb-1.5 text-ink">Granted permissions</p>
              <div className="flex flex-wrap gap-1.5">
                {data.grantedPermissions.length > 0 ? (
                  data.grantedPermissions.map((perm) => (
                    <span
                      key={perm}
                      className="border border-line bg-canvas-deep px-1.5 py-0.5 font-mono text-[10px] text-ink-soft"
                    >
                      {perm}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-ink-faint">None recorded</span>
                )}
              </div>
            </div>

            {data.missingPermissions.length > 0 && (
              <div>
                <p className="label-mono mb-1.5 text-warning">Missing permissions</p>
                <div className="flex flex-wrap gap-1.5">
                  {data.missingPermissions.map((perm) => (
                    <span
                      key={perm}
                      className="border border-warning/30 bg-warning-soft px-1.5 py-0.5 font-mono text-[10px] text-warning"
                    >
                      {perm}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {data.errors && data.errors.length > 0 && (
              <div className="border border-danger/30 bg-danger-soft p-2.5 text-xs text-danger">
                {data.errors.join("; ")}
              </div>
            )}
          </div>
        ) : null}

        <DialogFooter>
          <Button variant="outline" size="sm" onClick={() => setOpen(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function ManualWhatsAppModal() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  const [wabaId, setWabaId] = useState("");
  const [phoneNumberId, setPhoneNumberId] = useState("");
  const [displayPhoneNumber, setDisplayPhoneNumber] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [accessToken, setAccessToken] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const result = await connectManualWhatsAppAction({
        wabaId,
        phoneNumberId,
        displayPhoneNumber,
        displayName,
        accessToken,
      });

      if (!result.ok) {
        toast.error(result.error);
        return;
      }

      toast.success(result.message ?? "WhatsApp connected successfully.");
      setOpen(false);
      router.refresh();
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <KeyRound className="size-3.5" />
          Manual WhatsApp setup
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Connect WhatsApp Business Platform</DialogTitle>
            <DialogDescription>
              Connect using a Meta System User Access Token and Phone Number ID.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-3">
            <div>
              <Label htmlFor="wabaId">WhatsApp Business Account (WABA) ID</Label>
              <Input
                id="wabaId"
                placeholder="e.g. 109827349182374"
                value={wabaId}
                onChange={(e) => setWabaId(e.target.value)}
                required
              />
            </div>
            <div>
              <Label htmlFor="phoneNumberId">Phone Number ID</Label>
              <Input
                id="phoneNumberId"
                placeholder="e.g. 102938475610293"
                value={phoneNumberId}
                onChange={(e) => setPhoneNumberId(e.target.value)}
                required
              />
            </div>
            <div>
              <Label htmlFor="displayPhone">Display Phone Number</Label>
              <Input
                id="displayPhone"
                placeholder="e.g. +1 555 123 4567"
                value={displayPhoneNumber}
                onChange={(e) => setDisplayPhoneNumber(e.target.value)}
                required
              />
            </div>
            <div>
              <Label htmlFor="displayName">Business Display Name</Label>
              <Input
                id="displayName"
                placeholder="e.g. Acme Support"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                required
              />
            </div>
            <div>
              <Label htmlFor="accessToken">System User Access Token</Label>
              <Input
                id="accessToken"
                type="password"
                placeholder="EAAB..."
                value={accessToken}
                onChange={(e) => setAccessToken(e.target.value)}
                required
              />
              <p className="mt-1 font-mono text-[10px] text-ink-faint">
                Encrypted at rest using AES-256-GCM. Never exposed to the browser.
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={pending}
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={pending}>
              {pending ? <Loader2 className="size-4 animate-spin" /> : null}
              Save and connect
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function DisconnectAccountButton({
  accountId,
  displayName,
}: {
  accountId: string;
  displayName: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  function disconnect() {
    startTransition(async () => {
      const result = await disconnectAccountAction({ accountId });
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      setOpen(false);
      toast.success(result.message ?? "Account disconnected.");
      router.refresh();
    });
  }

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <Button variant="ghost" size="sm" aria-label={`Disconnect ${displayName}`}>
          <Unplug className="size-3.5" />
          Disconnect
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Disconnect {displayName}?</AlertDialogTitle>
          <AlertDialogDescription>
            VERSZ deletes its stored credential and stops syncing this account. Content that
            was already published on the platform is not affected. You can reconnect later,
            but scheduled posts targeting this account will fail until you do.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            destructive
            disabled={pending}
            onClick={(event) => {
              event.preventDefault();
              disconnect();
            }}
          >
            {pending ? <Loader2 className="size-4 animate-spin" /> : null}
            Disconnect account
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function CopyVariables({ variables }: { variables: string[] }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(variables.join("\n"));
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <Button type="button" variant="outline" size="sm" onClick={copy}>
      {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
      {copied ? "Copied" : "Copy variable names"}
    </Button>
  );
}
