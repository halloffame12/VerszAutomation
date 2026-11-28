import "server-only";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import {
  backgroundJob,
  socialAccount,
  webhookEvent,
} from "@/lib/db/schema";
import { WebhookDeduplication } from "./deduplication";

export type IngestWebhookResult = {
  status: "persisted" | "duplicate" | "unresolved_workspace";
  eventId?: string;
};

export class WebhookProcessor {
  /**
   * Resolves the workspace ID from external account identifiers in the incoming webhook.
   */
  static async resolveWorkspace(
    externalId: string,
  ): Promise<{ workspaceId: string; accountId: string } | null> {
    const db = getDb();
    const [account] = await db
      .select({
        workspaceId: socialAccount.workspaceId,
        accountId: socialAccount.id,
      })
      .from(socialAccount)
      .where(
        and(
          eq(socialAccount.externalId, externalId),
          eq(socialAccount.status, "connected"),
        ),
      )
      .limit(1);

    return account ?? null;
  }

  /**
   * Ingests, verifies signature, deduplicates, and persists webhook event.
   * Schedules a background job for asynchronous handling without blocking webhook response.
   */
  static async ingest({
    provider,
    externalEventId,
    signatureValid,
    payload,
    targetExternalId,
  }: {
    provider: string;
    externalEventId?: string;
    signatureValid: boolean;
    payload: Record<string, unknown>;
    targetExternalId?: string;
  }): Promise<IngestWebhookResult> {
    const db = getDb();
    const eventId =
      externalEventId || WebhookDeduplication.generateEventId(provider, payload);

    // 1. Check deduplication
    const isDup = await WebhookDeduplication.isDuplicate(provider, eventId);
    if (isDup) {
      return { status: "duplicate", eventId };
    }

    // 2. Resolve workspace if target external account identifier exists
    let workspaceId: string | null = null;
    if (targetExternalId) {
      const match = await this.resolveWorkspace(targetExternalId);
      if (match) workspaceId = match.workspaceId;
    }

    // 3. Persist raw event before processing
    const [inserted] = await db
      .insert(webhookEvent)
      .values({
        workspaceId,
        provider,
        externalEventId: eventId,
        signatureValid,
        status: "received",
        payload,
      })
      .returning({ id: webhookEvent.id });

    // 4. Schedule background job for asynchronous business processing
    if (inserted && workspaceId) {
      await db.insert(backgroundJob).values({
        workspaceId,
        type: `webhook.process.${provider}`,
        status: "queued",
        payload: {
          webhookEventId: inserted.id,
          provider,
          externalEventId: eventId,
        },
        idempotencyKey: `job_${provider}_${eventId}`,
      });
    }

    return {
      status: workspaceId ? "persisted" : "unresolved_workspace",
      eventId,
    };
  }
}
