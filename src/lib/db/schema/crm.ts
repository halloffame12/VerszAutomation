import {
  index,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { user } from "./auth";
import { workspace } from "./workspaces";
import { contact } from "./contacts";
import { conversation } from "./engagement";

export const leadStatusEnum = pgEnum("lead_status", [
  "new",
  "contacted",
  "qualified",
  "proposal",
  "won",
  "lost",
]);

export const lead = pgTable(
  "lead",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspace.id, { onDelete: "cascade" }),
    contactId: uuid("contact_id")
      .notNull()
      .references(() => contact.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    status: leadStatusEnum("status").notNull().default("new"),
    value: numeric("value", { precision: 12, scale: 2 }),
    currency: text("currency").notNull().default("USD"),
    sourcePlatform: text("source_platform"),
    conversationId: uuid("conversation_id").references(() => conversation.id, {
      onDelete: "set null",
    }),
    assignedToId: text("assigned_to_id").references(() => user.id, { onDelete: "set null" }),
    notes: text("notes").notNull().default(""),
    metadata: jsonb("metadata").$type<Record<string, unknown>>().notNull().default({}),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index("lead_workspace_idx").on(t.workspaceId, t.status),
    index("lead_contact_idx").on(t.contactId),
  ],
);
