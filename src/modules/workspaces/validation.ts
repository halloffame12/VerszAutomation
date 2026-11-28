import { z } from "zod";
import { slugify } from "@/lib/utils";

export const workspaceNameSchema = z
  .string()
  .trim()
  .min(2, "Use at least 2 characters.")
  .max(64, "Keep the name under 64 characters.");

export const workspaceSlugSchema = z
  .string()
  .trim()
  .min(2, "Use at least 2 characters.")
  .max(48, "Keep the slug under 48 characters.")
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and single hyphens.");

export const createWorkspaceSchema = z.object({
  name: workspaceNameSchema,
  slug: workspaceSlugSchema.optional(),
  timezone: z.string().trim().min(1).max(64).default("UTC"),
});

export type CreateWorkspaceInput = z.infer<typeof createWorkspaceSchema>;

export const updateWorkspaceSchema = z.object({
  name: workspaceNameSchema,
  description: z.string().trim().max(280, "Keep the description under 280 characters.").default(""),
  timezone: z.string().trim().min(1).max(64),
  locale: z.string().trim().min(2).max(10).default("en"),
});

export type UpdateWorkspaceInput = z.infer<typeof updateWorkspaceSchema>;

export const inviteMemberSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address."),
  roleKey: z.enum(["admin", "manager", "agent", "viewer"]),
});

export type InviteMemberInput = z.infer<typeof inviteMemberSchema>;

export const updateMemberRoleSchema = z.object({
  memberId: z.string().uuid(),
  roleKey: z.enum(["owner", "admin", "manager", "agent", "viewer"]),
});

export const removeMemberSchema = z.object({
  memberId: z.string().uuid(),
});

export const switchWorkspaceSchema = z.object({
  workspaceId: z.string().uuid(),
});

/** Derives a unique-friendly base slug from a workspace name. */
export function slugCandidate(name: string): string {
  const slug = slugify(name);
  return slug.length >= 2 ? slug : `workspace-${Math.random().toString(36).slice(2, 6)}`;
}

export const TIMEZONES = [
  "UTC",
  "Europe/London",
  "Europe/Berlin",
  "Europe/Paris",
  "Europe/Madrid",
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "America/Sao_Paulo",
  "Asia/Dubai",
  "Asia/Kolkata",
  "Asia/Singapore",
  "Asia/Tokyo",
  "Australia/Sydney",
] as const;
