"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { actionSuccess, type ActionResult } from "@/lib/validation/errors";
import { authorize } from "@/server/workspaces/guard";
import { handleActionError } from "@/server/actions/handle-error";
import {
  ConnectionService,
  type ConnectionDiagnostics,
  type DiscoveredAccount,
} from "./index";

const disconnectSchema = z.object({
  accountId: z.string().uuid("Choose a valid account."),
});

const syncSchema = z.object({
  accountId: z.string().uuid("Choose a valid account."),
});

const manualWhatsAppSchema = z.object({
  wabaId: z.string().min(5, "Enter a valid WhatsApp Business Account ID."),
  phoneNumberId: z.string().min(5, "Enter a valid Phone Number ID."),
  displayPhoneNumber: z.string().min(6, "Enter the WhatsApp display phone number."),
  displayName: z.string().min(2, "Enter a business display name."),
  accessToken: z.string().min(10, "Enter the System User access token."),
});

/**
 * Removes a connected account and its stored credentials from this workspace.
 */
export async function disconnectAccountAction(input: unknown): Promise<ActionResult> {
  try {
    const context = await authorize("integrations:disconnect");
    const { accountId } = disconnectSchema.parse(input);

    const removed = await ConnectionService.disconnectAccount(
      context.workspace.id,
      accountId,
      context.user.id,
    );

    revalidatePath("/app", "layout");
    revalidatePath("/app/connections");

    return actionSuccess(undefined, `${removed.displayName} disconnected.`);
  } catch (error) {
    return handleActionError(error, "integration.disconnect");
  }
}

/**
 * Synchronizes metadata and health for a connected account.
 */
export async function syncAccountAction(input: unknown): Promise<ActionResult> {
  try {
    const context = await authorize("integrations:connect");
    const { accountId } = syncSchema.parse(input);

    await ConnectionService.syncAccount(context.workspace.id, accountId);

    revalidatePath("/app/connections");
    return actionSuccess(undefined, "Account synchronized successfully.");
  } catch (error) {
    return handleActionError(error, "integration.sync");
  }
}

/**
 * Retrieves connection diagnostics and token status for an account.
 */
export async function getAccountDiagnosticsAction(
  accountId: string,
): Promise<ActionResult<ConnectionDiagnostics>> {
  try {
    const context = await authorize("integrations:read");
    const diagnostics = await ConnectionService.getDiagnostics(
      context.workspace.id,
      accountId,
    );

    return actionSuccess(diagnostics);
  } catch (error) {
    return handleActionError(error, "integration.diagnostics");
  }
}

/**
 * Connects a WhatsApp Business Account using manual credentials (System User token).
 */
export async function connectManualWhatsAppAction(
  input: unknown,
): Promise<ActionResult<{ id: string; displayName: string }>> {
  try {
    const context = await authorize("integrations:connect");
    const data = manualWhatsAppSchema.parse(input);

    const account: DiscoveredAccount = {
      platform: "whatsapp",
      externalId: data.phoneNumberId,
      displayName: data.displayName,
      username: data.displayPhoneNumber,
      avatarUrl: null,
      accountType: "WhatsApp Business (Manual / System Token)",
      tokenInfo: {
        accessToken: data.accessToken,
        expiresAt: null, // Permanent system user token
        isLongLived: true,
      },
      scopes: ["whatsapp_business_messaging", "whatsapp_business_management"],
      metadata: {
        wabaId: data.wabaId,
        phoneNumberId: data.phoneNumberId,
        displayPhoneNumber: data.displayPhoneNumber,
        onboardingType: "manual_credentials",
      },
      permissions: [
        { permission: "whatsapp_business_messaging", granted: true },
        { permission: "whatsapp_business_management", granted: true },
      ],
    };

    const connected = await ConnectionService.connectAccount({
      workspaceId: context.workspace.id,
      actorId: context.user.id,
      account,
    });

    revalidatePath("/app", "layout");
    revalidatePath("/app/connections");

    return actionSuccess(connected, `${data.displayName} connected successfully.`);
  } catch (error) {
    return handleActionError(error, "integration.manual_whatsapp");
  }
}
