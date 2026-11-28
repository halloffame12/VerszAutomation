import {
  date,
  index,
  jsonb,
  numeric,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { workspace } from "./workspaces";

/**
 * Analytics are only ever written from platform API responses or internal
 * event aggregation. Nothing here is seeded with synthetic values.
 */
export const analyticsSnapshot = pgTable(
  "analytics_snapshot",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspace.id, { onDelete: "cascade" }),
    socialAccountId: uuid("social_account_id"),
    capturedFor: date("captured_for").notNull(),
    granularity: text("granularity").notNull().default("day"),
    source: text("source").notNull(),
    metrics: jsonb("metrics").$type<Record<string, number>>().notNull().default({}),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("analytics_snapshot_unique_idx").on(
      t.workspaceId,
      t.socialAccountId,
      t.capturedFor,
      t.granularity,
    ),
    index("analytics_snapshot_workspace_idx").on(t.workspaceId, t.capturedFor),
  ],
);

export const accountMetric = pgTable(
  "account_metric",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspace.id, { onDelete: "cascade" }),
    socialAccountId: uuid("social_account_id").notNull(),
    metric: text("metric").notNull(),
    value: numeric("value", { precision: 16, scale: 4 }).notNull(),
    periodStart: timestamp("period_start", { withTimezone: true }).notNull(),
    periodEnd: timestamp("period_end", { withTimezone: true }).notNull(),
    capturedAt: timestamp("captured_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("account_metric_unique_idx").on(
      t.socialAccountId,
      t.metric,
      t.periodStart,
      t.periodEnd,
    ),
  ],
);

export const postMetric = pgTable(
  "post_metric",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspace.id, { onDelete: "cascade" }),
    variantId: uuid("variant_id").notNull(),
    metric: text("metric").notNull(),
    value: numeric("value", { precision: 16, scale: 4 }).notNull(),
    capturedAt: timestamp("captured_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex("post_metric_unique_idx").on(t.variantId, t.metric, t.capturedAt)],
);
