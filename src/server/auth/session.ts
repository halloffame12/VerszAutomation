import "server-only";
import { headers } from "next/headers";
import { getAuth } from "@/lib/auth/auth";

type AuthInstance = ReturnType<typeof getAuth>;

export type AuthSession = AuthInstance["$Infer"]["Session"];
export type AuthUser = AuthSession["user"];

/** Reads the Better Auth session for the current request. */
export async function getSession(): Promise<AuthSession | null> {
  try {
    const requestHeaders = await headers();
    const result = await getAuth().api.getSession({ headers: requestHeaders });
    return (result ?? null) as AuthSession | null;
  } catch (error) {
    // A missing database during local setup should render a recoverable state,
    // not crash the marketing site. The reason is logged, never swallowed
    // silently.
    console.warn("[auth] session lookup failed:", (error as Error).message);
    return null;
  }
}

export function sessionUser(session: AuthSession | null): AuthUser | null {
  return session?.user ?? null;
}
