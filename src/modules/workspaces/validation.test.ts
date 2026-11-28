import { describe, it, expect } from "vitest";
import { slugify } from "@/lib/utils";
import {
  workspaceNameSchema,
  workspaceSlugSchema,
  createWorkspaceSchema,
  updateWorkspaceSchema,
  inviteMemberSchema,
  updateMemberRoleSchema,
  removeMemberSchema,
  switchWorkspaceSchema,
  slugCandidate,
  TIMEZONES,
} from "@/modules/workspaces/validation";

describe("slugify", () => {
  it("normalises names", () => {
    expect(slugify("Hart & Sons")).toBe("hart-sons");
    expect(slugify("  Cafe   Central  ")).toBe("cafe-central");
    expect(slugify("Résumé")).toBe("resume");
    expect(slugify("a-b--c")).toBe("a-b-c");
  });

  it("truncates to 48 characters", () => {
    expect(slugify("a".repeat(100)).length).toBeLessThanOrEqual(48);
  });
});

describe("slugCandidate", () => {
  it("produces a valid slug base", () => {
    expect(slugCandidate("Hart & Sons")).toBe("hart-sons");
  });

  it("falls back when the name has no slug characters", () => {
    expect(slugCandidate("!!!")).toMatch(/^workspace-[a-z0-9]{4}$/);
  });
});

describe("workspace validation", () => {
  it("accepts a valid name and slug", () => {
    expect(workspaceNameSchema.parse("Hart & Sons")).toBe("Hart & Sons");
    expect(workspaceSlugSchema.parse("hart-and-sons")).toBe("hart-and-sons");
  });

  it("rejects short or malformed slugs", () => {
    expect(() => workspaceSlugSchema.parse("a")).toThrow();
    expect(() => workspaceSlugSchema.parse("Hart")).toThrow();
    expect(() => workspaceSlugSchema.parse("hart--sons")).toThrow();
    expect(() => workspaceSlugSchema.parse("-hart")).toThrow();
  });

  it("parses a create payload with defaults", () => {
    const parsed = createWorkspaceSchema.parse({ name: "Acme" });
    expect(parsed.slug).toBeUndefined();
    expect(parsed.timezone).toBe("UTC");
  });

  it("rejects an oversized description", () => {
    expect(() =>
      updateWorkspaceSchema.parse({
        name: "Acme",
        description: "x".repeat(281),
        timezone: "UTC",
        locale: "en",
      }),
    ).toThrow();
  });

  it("accepts a valid update payload", () => {
    const parsed = updateWorkspaceSchema.parse({
      name: "Acme",
      description: "A small business.",
      timezone: "Europe/London",
      locale: "en-GB",
    });
    expect(parsed.timezone).toBe("Europe/London");
    expect(parsed.locale).toBe("en-GB");
  });
});

describe("member validation", () => {
  it("validates invite payloads", () => {
    expect(inviteMemberSchema.parse({ email: "A@B.com", roleKey: "agent" })).toEqual({
      email: "a@b.com",
      roleKey: "agent",
    });
    expect(() => inviteMemberSchema.parse({ email: "nope", roleKey: "agent" })).toThrow();
    expect(() => inviteMemberSchema.parse({ email: "a@b.com", roleKey: "owner" })).toThrow();
  });

  it("validates role change payloads", () => {
    const id = "123e4567-e89b-12d3-a456-426614174000";
    expect(updateMemberRoleSchema.parse({ memberId: id, roleKey: "admin" }).roleKey).toBe("admin");
    expect(() => updateMemberRoleSchema.parse({ memberId: "not-a-uuid", roleKey: "admin" })).toThrow();
  });

  it("validates removal and switch payloads", () => {
    const id = "123e4567-e89b-12d3-a456-426614174000";
    expect(removeMemberSchema.parse({ memberId: id }).memberId).toBe(id);
    expect(switchWorkspaceSchema.parse({ workspaceId: id }).workspaceId).toBe(id);
  });
});

describe("timezones", () => {
  it("includes UTC and common zones", () => {
    expect(TIMEZONES).toContain("UTC");
    expect(TIMEZONES).toContain("America/New_York");
    expect(new Set(TIMEZONES).size).toBe(TIMEZONES.length);
  });
});
