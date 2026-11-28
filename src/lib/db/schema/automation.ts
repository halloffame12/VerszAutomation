import {
  boolean,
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

export const workflowStatusEnum = pgEnum("workflow_status", [
  "draft",
  "active",
  "paused",
  "archived",
]);

export const executionStatusEnum = pgEnum("execution_status", [
  "queued",
  "running",
  "succeeded",
  "failed",
  "skipped",
]);

export const triggerTypeEnum = pgEnum("trigger_type", [
  "instagram_message",
  "facebook_message",
  "whatsapp_message",
  "comment",
  "lead_created",
  "contact_created",
  "schedule",
  "manual",
]);

export const conditionTypeEnum = pgEnum("condition_type", [
  "message_contains",
  "platform_equals",
  "contact_has_tag",
  "conversation_assigned",
  "business_hours",
  "previous_interaction",
]);

export const actionTypeEnum = pgEnum("action_type", [
  "send_message",
  "ai_response",
  "add_tag",
  "create_lead",
  "assign_conversation",
  "add_note",
  "notify_member",
  "wait",
  "run_workflow",
]);

export const automationWorkflow = pgTable(
  "automation_workflow",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspace.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    description: text("description").notNull().default(""),
    status: workflowStatusEnum("status").notNull().default("draft"),
    version: integer("version").notNull().default(1),
    executionLimitPerHour: integer("execution_limit_per_hour").notNull().default(120),
    maxDepth: integer("max_depth").notNull().default(5),
    createdById: text("created_by_id").references(() => user.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("automation_workflow_workspace_idx").on(t.workspaceId, t.status)],
);

export const automationTrigger = pgTable(
  "automation_trigger",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspace.id, { onDelete: "cascade" }),
    workflowId: uuid("workflow_id")
      .notNull()
      .references(() => automationWorkflow.id, { onDelete: "cascade" }),
    type: triggerTypeEnum("type").notNull(),
    config: jsonb("config").$type<Record<string, unknown>>().notNull().default({}),
    isEnabled: boolean("is_enabled").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("automation_trigger_workflow_idx").on(t.workflowId)],
);

export const automationCondition = pgTable(
  "automation_condition",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspace.id, { onDelete: "cascade" }),
    workflowId: uuid("workflow_id")
      .notNull()
      .references(() => automationWorkflow.id, { onDelete: "cascade" }),
    position: integer("position").notNull().default(0),
    logicGroup: text("logic_group").notNull().default("all"),
    type: conditionTypeEnum("type").notNull(),
    config: jsonb("config").$type<Record<string, unknown>>().notNull().default({}),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("automation_condition_workflow_idx").on(t.workflowId, t.position)],
);

export const automationAction = pgTable(
  "automation_action",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspace.id, { onDelete: "cascade" }),
    workflowId: uuid("workflow_id")
      .notNull()
      .references(() => automationWorkflow.id, { onDelete: "cascade" }),
    position: integer("position").notNull().default(0),
    type: actionTypeEnum("type").notNull(),
    config: jsonb("config").$type<Record<string, unknown>>().notNull().default({}),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("automation_action_workflow_idx").on(t.workflowId, t.position)],
);

export const automationExecution = pgTable(
  "automation_execution",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspace.id, { onDelete: "cascade" }),
    workflowId: uuid("workflow_id")
      .notNull()
      .references(() => automationWorkflow.id, { onDelete: "cascade" }),
    triggerType: triggerTypeEnum("trigger_type").notNull(),
    status: executionStatusEnum("status").notNull().default("queued"),
    idempotencyKey: text("idempotency_key").notNull(),
    depth: integer("depth").notNull().default(0),
    subjectType: text("subject_type"),
    subjectId: uuid("subject_id"),
    startedAt: timestamp("started_at", { withTimezone: true }),
    finishedAt: timestamp("finished_at", { withTimezone: true }),
    error: text("error"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("automation_execution_idempotency_idx").on(t.idempotencyKey),
    index("automation_execution_workspace_idx").on(t.workspaceId, t.createdAt),
    index("automation_execution_workflow_idx").on(t.workflowId, t.status),
  ],
);

export const automationExecutionLog = pgTable(
  "automation_execution_log",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspace.id, { onDelete: "cascade" }),
    executionId: uuid("execution_id")
      .notNull()
      .references(() => automationExecution.id, { onDelete: "cascade" }),
    stepType: text("step_type").notNull(),
    stepId: uuid("step_id"),
    status: text("status").notNull().default("ok"),
    message: text("message"),
    data: jsonb("data").$type<Record<string, unknown>>(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("automation_execution_log_execution_idx").on(t.executionId, t.createdAt)],
);
