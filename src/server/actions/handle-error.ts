import "server-only";
import { ZodError } from "zod";
import { DatabaseNotConfiguredError } from "@/config/env";
import { CredentialEncryptionUnavailableError } from "@/lib/security/encryption";
import { toFieldErrors, type ActionResult } from "@/lib/validation/errors";
import { ForbiddenError } from "@/server/permissions";
import { InvitationError } from "@/modules/workspaces/invitations";
import { WorkspaceLimitError } from "@/modules/workspaces/service";

/**
 * Maps known failures to user-facing messages. Unexpected errors are logged with
 * enough context to debug, and the caller receives a generic message rather than
 * an internal stack trace.
 */
export function handleActionError(error: unknown, context: string): ActionResult<never> {
  if (error instanceof ZodError) {
    return {
      ok: false,
      error: error.issues[0]?.message ?? "Check the highlighted fields.",
      fieldErrors: toFieldErrors(error),
    };
  }

  if (error instanceof ForbiddenError) {
    return {
      ok: false,
      error: "Your role does not allow this action. Ask a workspace admin for access.",
    };
  }

  if (
    error instanceof InvitationError ||
    error instanceof WorkspaceLimitError ||
    error instanceof CredentialEncryptionUnavailableError ||
    error instanceof DatabaseNotConfiguredError
  ) {
    return { ok: false, error: error.message };
  }

  console.error(`[action:${context}]`, error);
  return {
    ok: false,
    error: "Something went wrong on our side. The action was not completed.",
  };
}
