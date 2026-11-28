import "server-only";
import { and, desc, eq, sql } from "drizzle-orm";
import { getDb } from "@/lib/db";
import {
  automationExecution,
  automationWorkflow,
  contentPost,
  conversation,
  lead,
  publishingJob,
  socialAccount,
} from "@/lib/db/schema";

export type OverviewCounts = {
  connectedAccounts: number;
  publishedPosts: number;
  scheduledPosts: number;
  unreadMessages: number;
  activeAutomations: number;
  leads: number;
  failedJobs: number;
};

async function count(query: PromiseLike<Array<{ value: number }>>): Promise<number> {
  const [row] = await query;
  return row?.value ?? 0;
}

export async function getOverviewCounts(workspaceId: string): Promise<OverviewCounts> {
  const db = getDb();

  const [
    connectedAccounts,
    publishedPosts,
    scheduledPosts,
    unreadMessages,
    activeAutomations,
    leads,
    failedJobs,
  ] = await Promise.all([
    count(
      db
        .select({ value: sql<number>`count(*)::int` })
        .from(socialAccount)
        .where(and(eq(socialAccount.workspaceId, workspaceId), eq(socialAccount.status, "connected"))),
    ),
    count(
      db
        .select({ value: sql<number>`count(*)::int` })
        .from(contentPost)
        .where(and(eq(contentPost.workspaceId, workspaceId), eq(contentPost.status, "published"))),
    ),
    count(
      db
        .select({ value: sql<number>`count(*)::int` })
        .from(contentPost)
        .where(and(eq(contentPost.workspaceId, workspaceId), eq(contentPost.status, "scheduled"))),
    ),
    count(
      db
        .select({ value: sql<number>`coalesce(sum(${conversation.unreadCount}), 0)::int` })
        .from(conversation)
        .where(eq(conversation.workspaceId, workspaceId)),
    ),
    count(
      db
        .select({ value: sql<number>`count(*)::int` })
        .from(automationWorkflow)
        .where(
          and(eq(automationWorkflow.workspaceId, workspaceId), eq(automationWorkflow.status, "active")),
        ),
    ),
    count(
      db
        .select({ value: sql<number>`count(*)::int` })
        .from(lead)
        .where(eq(lead.workspaceId, workspaceId)),
    ),
    count(
      db
        .select({ value: sql<number>`count(*)::int` })
        .from(publishingJob)
        .where(and(eq(publishingJob.workspaceId, workspaceId), eq(publishingJob.status, "failed"))),
    ),
  ]);

  return {
    connectedAccounts,
    publishedPosts,
    scheduledPosts,
    unreadMessages,
    activeAutomations,
    leads,
    failedJobs,
  };
}

export type ScheduledPostRow = {
  id: string;
  title: string;
  scheduledFor: Date | null;
  status: string;
};

export async function listUpcomingPosts(
  workspaceId: string,
  limit = 5,
): Promise<ScheduledPostRow[]> {
  const db = getDb();
  return db
    .select({
      id: contentPost.id,
      title: contentPost.title,
      scheduledFor: contentPost.scheduledFor,
      status: contentPost.status,
    })
    .from(contentPost)
    .where(and(eq(contentPost.workspaceId, workspaceId), eq(contentPost.status, "scheduled")))
    .orderBy(contentPost.scheduledFor)
    .limit(limit);
}

export type ConversationPreviewRow = {
  id: string;
  platform: string;
  subject: string | null;
  lastMessagePreview: string | null;
  lastMessageAt: Date | null;
  unreadCount: number;
  status: string;
};

export async function listRecentConversations(
  workspaceId: string,
  limit = 5,
): Promise<ConversationPreviewRow[]> {
  const db = getDb();
  return db
    .select({
      id: conversation.id,
      platform: conversation.platform,
      subject: conversation.subject,
      lastMessagePreview: conversation.lastMessagePreview,
      lastMessageAt: conversation.lastMessageAt,
      unreadCount: conversation.unreadCount,
      status: conversation.status,
    })
    .from(conversation)
    .where(eq(conversation.workspaceId, workspaceId))
    .orderBy(desc(conversation.lastMessageAt))
    .limit(limit);
}

export type ExecutionPreviewRow = {
  id: string;
  workflowName: string;
  status: string;
  createdAt: Date;
  error: string | null;
};

export async function listRecentExecutions(
  workspaceId: string,
  limit = 4,
): Promise<ExecutionPreviewRow[]> {
  const db = getDb();
  return db
    .select({
      id: automationExecution.id,
      workflowName: automationWorkflow.name,
      status: automationExecution.status,
      createdAt: automationExecution.createdAt,
      error: automationExecution.error,
    })
    .from(automationExecution)
    .innerJoin(automationWorkflow, eq(automationWorkflow.id, automationExecution.workflowId))
    .where(eq(automationExecution.workspaceId, workspaceId))
    .orderBy(desc(automationExecution.createdAt))
    .limit(limit);
}

export type SocialAccountRow = {
  id: string;
  platform: string;
  displayName: string;
  username: string | null;
  status: string;
  accountType: string | null;
  tokenExpiresAt: Date | null;
  lastSyncedAt: Date | null;
  scopes: string[];
};

export async function listSocialAccounts(workspaceId: string): Promise<SocialAccountRow[]> {
  const db = getDb();
  return db
    .select({
      id: socialAccount.id,
      platform: socialAccount.platform,
      displayName: socialAccount.displayName,
      username: socialAccount.username,
      status: socialAccount.status,
      accountType: socialAccount.accountType,
      tokenExpiresAt: socialAccount.tokenExpiresAt,
      lastSyncedAt: socialAccount.lastSyncedAt,
      scopes: socialAccount.scopes,
    })
    .from(socialAccount)
    .where(eq(socialAccount.workspaceId, workspaceId))
    .orderBy(socialAccount.platform, socialAccount.displayName);
}
