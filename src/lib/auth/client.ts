"use client";

import { createAuthClient } from "better-auth/react";

/**
 * Browser auth client. Talks to /api/auth/* and never touches the database or
 * any server secret.
 */
export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_APP_URL || undefined,
});

export const { signIn, signUp, signOut, useSession } = authClient;
