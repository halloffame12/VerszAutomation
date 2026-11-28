import { describe, it, expect } from "vitest";
import { assertCan, ForbiddenError, roleDefinition } from "@/server/permissions";

describe("tenant authorization invariants", () => {
  it("throws when a capability is missing", () => {
    expect(() => assertCan("viewer", "workspace:update")).toThrow(ForbiddenError);
    expect(() => assertCan("agent", "members:remove")).toThrow(ForbiddenError);
  });

  it("does not throw for granted capabilities", () => {
    expect(() => assertCan("owner", "workspace:delete")).not.toThrow();
    expect(() => assertCan("admin", "members:remove")).not.toThrow();
  });

  it("role ranks are ordered", () => {
    const order = ["viewer", "agent", "manager", "admin", "owner"] as const;
    for (let i = 1; i < order.length; i += 1) {
      expect(roleDefinition(order[i]).rank > roleDefinition(order[i - 1]).rank).toBe(true);
    }
  });
});
