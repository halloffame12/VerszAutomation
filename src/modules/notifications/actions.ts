"use server";

import { revalidatePath } from "next/cache";
import { and, eq, isNull } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { notification } from "@/lib/db/schema";
import { actionSuccess, type ActionResult } from "@/lib/validation/errors";
import { requireWorkspace } from "@/server/workspaces/context";
import { handleActionError } from "@/server/actions/handle-error";

export async function markNotificationsReadAction(): Promise<ActionResult> {
  try {
    const context = await requireWorkspace();
    const db = getDb();

    await db
      .update(notification)
      .set({ readAt: new Date() })
      .where(
        and(
          eq(notification.workspaceId, context.workspace.id),
          eq(notification.userId, context.user.id),
          isNull(notification.readAt),
        ),
      );

    revalidatePath("/app", "layout");
    return actionSuccess(undefined, "Notifications marked as read.");
  } catch (error) {
    return handleActionError(error, "notifications.read");
  }
}
