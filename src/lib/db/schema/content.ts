import {
  bigint,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { user } from "./auth";
import { workspace } from "./workspaces";

export const mediaKindEnum = pgEnum("media_kind", ["image", "video", "document"]);
export const mediaStatusEnum = pgEnum("media_status", ["pending", "ready", "failed"]);

export const postStatusEnum = pgEnum("post_status", [
  "draft",
  "scheduled",
  "publishing",
  "published",
  "partially_published",
  "failed",
  "cancelled",
]);

export const variantStatusEnum = pgEnum("variant_status", [
  "draft",
  "queued",
  "publishing",
  "published",
  "failed",
  "skipped",
]);

export const postFormatEnum = pgEnum("post_format", [
  "single_image",
  "carousel",
  "reel",
  "video",
  "story",
  "text",
  "template",
]);

export const publishingJobStatusEnum = pgEnum("publishing_job_status", [
  "queued",
  "running",
  "succeeded",
  "failed",
  "cancelled",
]);

export const mediaAsset = pgTable(
  "media_asset",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspace.id, { onDelete: "cascade" }),
    kind: mediaKindEnum("kind").notNull(),
    storageKey: text("storage_key").notNull(),
    mimeType: text("mime_type").notNull(),
    byteSize: bigint("byte_size", { mode: "number" }).notNull(),
    width: integer("width"),
    height: integer("height"),
    durationSeconds: integer("duration_seconds"),
    checksum: text("checksum"),
    altText: text("alt_text"),
    status: mediaStatusEnum("status").notNull().default("pending"),
    createdById: text("created_by_id").references(() => user.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("media_asset_storage_key_idx").on(t.storageKey),
    index("media_asset_workspace_idx").on(t.workspaceId, t.createdAt),
  ],
);

export const contentPost = pgTable(
  "content_post",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspace.id, { onDelete: "cascade" }),
    title: text("title").notNull().default(""),
    caption: text("caption").notNull().default(""),
    status: postStatusEnum("status").notNull().default("draft"),
    scheduledFor: timestamp("scheduled_for", { withTimezone: true }),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    timezone: text("timezone").notNull().default("UTC"),
    createdById: text("created_by_id").references(() => user.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("content_post_workspace_idx").on(t.workspaceId, t.createdAt)],
);

export const contentVariant = pgTable(
  "content_variant",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspace.id, { onDelete: "cascade" }),
    postId: uuid("post_id")
      .notNull()
      .references(() => contentPost.id, { onDelete: "cascade" }),
    socialAccountId: uuid("social_account_id"),
    platform: text("platform").notNull(),
    format: postFormatEnum("format").notNull().default("single_image"),
    caption: text("caption").notNull().default(""),
    hashtags: jsonb("hashtags").$type<string[]>().notNull().default([]),
    mediaIds: uuid("media_ids").array().notNull().default([]),
    status: variantStatusEnum("status").notNull().default("draft"),
    platformPostId: text("platform_post_id"),
    permalink: text("permalink"),
    errorMessage: text("error_message"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index("content_variant_post_idx").on(t.postId),
    index("content_variant_workspace_idx").on(t.workspaceId),
  ],
);

export const publishingJob = pgTable(
  "publishing_job",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspace.id, { onDelete: "cascade" }),
    postId: uuid("post_id")
      .notNull()
      .references(() => contentPost.id, { onDelete: "cascade" }),
    status: publishingJobStatusEnum("status").notNull().default("queued"),
    runAt: timestamp("run_at", { withTimezone: true }).defaultNow().notNull(),
    attempts: integer("attempts").notNull().default(0),
    maxAttempts: integer("max_attempts").notNull().default(3),
    idempotencyKey: text("idempotency_key").notNull(),
    lockedAt: timestamp("locked_at", { withTimezone: true }),
    lastError: text("last_error"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("publishing_job_idempotency_idx").on(t.idempotencyKey),
    index("publishing_job_queue_idx").on(t.status, t.runAt),
  ],
);

export const publishingAttempt = pgTable(
  "publishing_attempt",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspace.id, { onDelete: "cascade" }),
    jobId: uuid("job_id")
      .notNull()
      .references(() => publishingJob.id, { onDelete: "cascade" }),
    variantId: uuid("variant_id").references(() => contentVariant.id, { onDelete: "set null" }),
    attemptNumber: integer("attempt_number").notNull(),
    status: text("status").notNull().default("started"),
    requestSummary: jsonb("request_summary").$type<Record<string, unknown>>(),
    responseSummary: jsonb("response_summary").$type<Record<string, unknown>>(),
    errorCode: text("error_code"),
    errorMessage: text("error_message"),
    startedAt: timestamp("started_at", { withTimezone: true }).defaultNow().notNull(),
    finishedAt: timestamp("finished_at", { withTimezone: true }),
  },
  (t) => [index("publishing_attempt_job_idx").on(t.jobId, t.attemptNumber)],
);

export const publishingResult = pgTable(
  "publishing_result",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspace.id, { onDelete: "cascade" }),
    variantId: uuid("variant_id")
      .notNull()
      .references(() => contentVariant.id, { onDelete: "cascade" }),
    platformPostId: text("platform_post_id").notNull(),
    permalink: text("permalink"),
    publishedAt: timestamp("published_at", { withTimezone: true }).defaultNow().notNull(),
    rawResponse: jsonb("raw_response").$type<Record<string, unknown>>(),
  },
  (t) => [uniqueIndex("publishing_result_variant_idx").on(t.variantId)],
);
