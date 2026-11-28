import "dotenv/config";
import { config } from "dotenv";
config({ path: [".env.local", ".env"], quiet: true });

import { getDb, closeDb } from "./index";
import { workspaceRole } from "./schema";
import { ROLE_DEFINITIONS } from "@/server/permissions";

/**
 * Seeds the global role catalog. Capabilities remain code-owned; this table is
 * the editable display metadata for roles and the anchor for future custom
 * roles. Safe to run repeatedly.
 */
async function main() {
  const db = getDb();

  for (const role of Object.values(ROLE_DEFINITIONS)) {
    await db
      .insert(workspaceRole)
      .values({
        key: role.key,
        name: role.name,
        description: role.description,
        capabilities: [...role.capabilities],
        isSystem: true,
        rank: role.rank,
      })
      .onConflictDoUpdate({
        target: workspaceRole.key,
        set: {
          name: role.name,
          description: role.description,
          capabilities: [...role.capabilities],
          rank: role.rank,
        },
      });
  }

  console.log(`Seeded ${Object.keys(ROLE_DEFINITIONS).length} system roles.`);
  await closeDb();
}

main().catch(async (error) => {
  console.error(error);
  await closeDb();
  process.exit(1);
});
