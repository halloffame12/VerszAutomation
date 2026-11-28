import "server-only";
import { createHash } from "node:crypto";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { webhookEvent } from "@/lib/db/schema";

export class WebhookDeduplication {
  /**
   * Generates a stable event id if Meta doesn't supply a top-level id.
   */
  static generateEventId(provider: string, payload: unknown): string {
    const serialized = JSON.stringify(payload);
    return createHash("sha256").update(`${provider}:${serialized}`).digest("hex");
  }

  /**
   * Checks whether the event has already been recorded in the database.
   */
  static async isDuplicate(provider: string, externalEventId: string): Promise<boolean> {
    const db = getDb();
    const existing = await db
      .select({ id: webhookEvent.id })
      .from(webhookEvent)
      .where(
        and(
          eq(webhookEvent.provider, provider),
          eq(webhookEvent.externalEventId, externalEventId),
        ),
      )
      .limit(1);

    return existing.length > 0;
  }
}
