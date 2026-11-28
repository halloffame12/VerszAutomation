import { describe, it, expect } from "vitest";
import {
  can,
  canManageMember,
  assignableRoles,
  roleDefinition,
  ROLE_KEYS,
} from "@/server/permissions";

describe("permissions", () => {
  it("grants capabilities by role", () => {
    expect(can("owner", "workspace:delete")).toBe(true);
    expect(can("admin", "workspace:delete")).toBe(false);
    expect(can("viewer", "content:read")).toBe(true);
    expect(can("viewer", "content:publish")).toBe(false);
    expect(can("agent", "inbox:reply")).toBe(true);
    expect(can("agent", "inbox:assign")).toBe(false);
    expect(can("manager", "inbox:assign")).toBe(true);
  });

  it("owner has every capability", () => {
    const caps = roleDefinition("owner").capabilities;
    for (const capability of caps) {
      expect(can("owner", capability)).toBe(true);
    }
  });

  it("viewer has only read capabilities", () => {
    const caps = roleDefinition("viewer").capabilities;
    for (const capability of caps) {
      expect(capability.endsWith(":read") || capability === "workspace:read").toBe(true);
    }
  });

  it("canManageMember respects rank and self", () => {
    expect(canManageMember("owner", "u1", "admin", "u2")).toBe(true);
    expect(canManageMember("admin", "u1", "owner", "u2")).toBe(false);
    expect(canManageMember("manager", "u1", "admin", "u2")).toBe(false);
    expect(canManageMember("owner", "u1", "admin", "u1")).toBe(false); // self
  });

  it("assignableRoles is empty for viewers", () => {
    expect(assignableRoles("viewer")).toHaveLength(0);
  });

  it("owners can assign any role including owner", () => {
    const keys = assignableRoles("owner").map((role) => role.key);
    expect(keys).toContain("owner");
    expect(keys).toContain("viewer");
    expect(keys).toHaveLength(ROLE_KEYS.length);
  });

  it("admins cannot assign owner", () => {
    const keys = assignableRoles("admin").map((role) => role.key);
    expect(keys).not.toContain("owner");
    expect(keys).toContain("admin");
  });

  it("roleDefinition returns seeded metadata", () => {
    const role = roleDefinition("manager");
    expect(role.name).toBe("Manager");
    expect(role.rank).toBeGreaterThan(roleDefinition("agent").rank);
  });
});
