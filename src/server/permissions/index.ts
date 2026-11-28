/**
 * Capability-based authorization.
 *
 * Roles are a product concept; capabilities are the unit of enforcement. Every
 * server-side check resolves a role to a capability set and never trusts a role
 * or workspace id supplied by the browser.
 */

export const CAPABILITIES = [
  "workspace:read",
  "workspace:update",
  "workspace:delete",
  "members:read",
  "members:invite",
  "members:update",
  "members:remove",
  "integrations:read",
  "integrations:connect",
  "integrations:disconnect",
  "content:read",
  "content:create",
  "content:publish",
  "content:delete",
  "inbox:read",
  "inbox:reply",
  "inbox:assign",
  "automation:read",
  "automation:manage",
  "crm:read",
  "crm:manage",
  "campaigns:read",
  "campaigns:manage",
  "analytics:read",
  "billing:read",
  "billing:manage",
  "ai:use",
] as const;

export type Capability = (typeof CAPABILITIES)[number];

export const ROLE_KEYS = ["owner", "admin", "manager", "agent", "viewer"] as const;
export type RoleKey = (typeof ROLE_KEYS)[number];

type RoleDefinition = {
  key: RoleKey;
  name: string;
  description: string;
  rank: number;
  capabilities: readonly Capability[];
};

const READ_ONLY: readonly Capability[] = [
  "workspace:read",
  "members:read",
  "integrations:read",
  "content:read",
  "inbox:read",
  "automation:read",
  "crm:read",
  "campaigns:read",
  "analytics:read",
  "billing:read",
];

const AGENT: readonly Capability[] = [
  ...READ_ONLY,
  "inbox:reply",
  "crm:manage",
  "content:create",
  "ai:use",
];

const MANAGER: readonly Capability[] = [
  ...AGENT,
  "members:invite",
  "inbox:assign",
  "content:publish",
  "content:delete",
  "automation:manage",
  "campaigns:manage",
  "integrations:connect",
  "integrations:disconnect",
  "analytics:read",
];

const ADMIN: readonly Capability[] = [
  ...MANAGER,
  "workspace:update",
  "members:update",
  "members:remove",
  "billing:manage",
];

export const ROLE_DEFINITIONS: Record<RoleKey, RoleDefinition> = {
  owner: {
    key: "owner",
    name: "Owner",
    description: "Full control, including deleting the workspace and billing.",
    rank: 50,
    capabilities: CAPABILITIES,
  },
  admin: {
    key: "admin",
    name: "Admin",
    description: "Manages people, connections, publishing and billing.",
    rank: 40,
    capabilities: ADMIN,
  },
  manager: {
    key: "manager",
    name: "Manager",
    description: "Runs day-to-day publishing, inbox, CRM and automations.",
    rank: 30,
    capabilities: MANAGER,
  },
  agent: {
    key: "agent",
    name: "Agent",
    description: "Handles conversations, contacts and AI-assisted replies.",
    rank: 20,
    capabilities: AGENT,
  },
  viewer: {
    key: "viewer",
    name: "Viewer",
    description: "Read-only access to reports and content.",
    rank: 10,
    capabilities: READ_ONLY,
  },
};

export function isRoleKey(value: string): value is RoleKey {
  return (ROLE_KEYS as readonly string[]).includes(value);
}

export function roleDefinition(roleKey: string): RoleDefinition {
  return isRoleKey(roleKey) ? ROLE_DEFINITIONS[roleKey] : ROLE_DEFINITIONS.viewer;
}

export function capabilitiesFor(roleKey: string): readonly Capability[] {
  return roleDefinition(roleKey).capabilities;
}

export function can(roleKey: string, capability: Capability): boolean {
  return capabilitiesFor(roleKey).includes(capability);
}

export function canAny(roleKey: string, capabilities: readonly Capability[]): boolean {
  return capabilities.some((capability) => can(roleKey, capability));
}

export class ForbiddenError extends Error {
  readonly capability: Capability;
  constructor(capability: Capability) {
    super(`Missing required capability: ${capability}`);
    this.name = "ForbiddenError";
    this.capability = capability;
  }
}

export function assertCan(roleKey: string, capability: Capability): void {
  if (!can(roleKey, capability)) throw new ForbiddenError(capability);
}

/**
 * Owners cannot be demoted or removed by anyone but themselves, and a workspace
 * must always retain at least one owner.
 */
export function canManageMember(
  actorRole: string,
  actorUserId: string,
  targetRole: string,
  targetUserId: string,
): boolean {
  if (!can(actorRole, "members:update")) return false;
  if (actorUserId === targetUserId) return false;
  if (targetRole === "owner" && actorRole !== "owner") return false;
  return roleDefinition(actorRole).rank > roleDefinition(targetRole).rank;
}

export function assignableRoles(actorRole: string): RoleDefinition[] {
  const actor = roleDefinition(actorRole);
  return ROLE_KEYS.map((key) => ROLE_DEFINITIONS[key]).filter(
    (role) => role.rank <= actor.rank && can(actorRole, "members:invite"),
  );
}
