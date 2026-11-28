import {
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
import { contact } from "./contacts";

export const conversationStatusEnum = pgEnum("conversation_status", [
  "open",
  "pending",
  "resolved",
  "snoozed",
]);

export const messageDirectionEnum = pgEnum("message_direction", [
  "inbound",
  "outbound",
  "internal_note",
]);

export const messageStatusEnum = pgEnum("message_status", [
  "received",
  "queued",
  "sent",
  "delivered",
  "read",
  "failed",
]);

export const participantRoleEnum = pgEnum("participant_role", ["customer", "agent", "bot"]);

export const commentStatusEnum = pgEnum("comment_status", ["new", "replied", "ignored"]);

export const conversation = pgTable(
  "conversation",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspace.id, { onDelete: "cascade" }),
    socialAccountId: uuid("social_account_id"),
    platform: text("platform").notNull(),
    externalThreadId: text("external_thread_id").notNull(),
    contactId: uuid("contact_id").references(() => contact.id, { onDelete: "set null" }),
    subject: text("subject"),
    status: conversationStatusEnum("status").notNull().default("open"),
    priority: text("priority").notNull().default("normal"),
    unreadCount: integer("unread_count").notNull().default(0),
    lastMessageAt: timestamp("last_message_at", { withTimezone: true }),
    lastMessagePreview: text("last_message_preview"),
    assignedToId: text("assigned_to_id").references(() => user.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("conversation_thread_unique_idx").on(t.workspaceId, t.platform, t.externalThreadId),
    index("conversation_workspace_idx").on(t.workspaceId, t.lastMessageAt),
    index("conversation_assigned_idx").on(t.workspaceId, t.assignedToId),
  ],
);

export const conversationParticipant = pgTable(
  "conversation_participant",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    conversationId: uuid("conversation_id")
      .notNull()
      .references(() => conversation.id, { onDelete: "cascade" }),
    role: participantRoleEnum("role").notNull().default("customer"),
    userId: text("user_id").references(() => user.id, { onDelete: "set null" }),
    externalId: text("external_id"),
    displayName: text("display_name"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("conversation_participant_conversation_idx").on(t.conversationId)],
);

export const message = pgTable(
  "message",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    conversationId: uuid("conversation_id")
      .notNull()
      .references(() => conversation.id, { onDelete: "cascade" }),
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspace.id, { onDelete: "cascade" }),
    direction: messageDirectionEnum("direction").notNull(),
    body: text("body"),
    attachments: jsonb("attachments")
      .$type<Array<{ kind: string; url: string; mimeType?: string }>>()
      .notNull()
      .default([]),
    externalId: text("external_id"),
    status: messageStatusEnum("status").notNull().default("received"),
    sentById: text("sent_by_id").references(() => user.id, { onDelete: "set null" }),
    sentAt: timestamp("sent_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index("message_conversation_idx").on(t.conversationId, t.createdAt),
    uniqueIndex("message_external_unique_idx").on(t.conversationId, t.externalId),
  ],
);

export const comment = pgTable(
  "comment",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspace.id, { onDelete: "cascade" }),
    socialAccountId: uuid("social_account_id"),
    externalId: text("external_id").notNull(),
    parentExternalId: text("parent_external_id"),
    authorName: text("author_name"),
    authorExternalId: text("author_external_id"),
    body: text("body").notNull(),
    permalink: text("permalink"),
    status: commentStatusEnum("status").notNull().default("new"),
    repliedMessageId: uuid("replied_message_id").references(() => message.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("comment_external_unique_idx").on(t.workspaceId, t.externalId),
    index("comment_workspace_idx").on(t.workspaceId, t.createdAt),
  ],
);

export const conversationAssignment = pgTable(
  "conversation_assignment",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    conversationId: uuid("conversation_id")
      .notNull()
      .references(() => conversation.id, { onDelete: "cascade" }),
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspace.id, { onDelete: "cascade" }),
    assignedToId: text("assigned_to_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    assignedById: text("assigned_by_id").references(() => user.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    unassignedAt: timestamp("unassigned_at", { withTimezone: true }),
  },
  (t) => [index("conversation_assignment_conversation_idx").on(t.conversationId)],
);
