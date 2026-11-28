import "server-only";
import { z } from "zod";

/**
 * Environment access is lazy and validated once. Importing this module must
 * never throw during `next build` — the build machine may legitimately have no
 * secrets, and pages are rendered dynamically at request time.
 */
const optionalUrl = z.string().url().optional().or(z.literal("")).transform((v) => v || undefined);

const serverSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),

  NEXT_PUBLIC_APP_URL: optionalUrl,
  BETTER_AUTH_URL: optionalUrl,
  BETTER_AUTH_SECRET: z.string().min(32).optional().or(z.literal("")).transform((v) => v || undefined),

  DATABASE_URL: z.string().min(1).optional().or(z.literal("")).transform((v) => v || undefined),

  CREDENTIAL_ENCRYPTION_KEY: z.string().optional().or(z.literal("")).transform((v) => v || undefined),
  CREDENTIAL_ENCRYPTION_KEY_PREVIOUS: z
    .string()
    .optional()
    .or(z.literal(""))
    .transform((v) => v || undefined),

  R2_ACCOUNT_ID: z.string().optional(),
  R2_ACCESS_KEY_ID: z.string().optional(),
  R2_SECRET_ACCESS_KEY: z.string().optional(),
  R2_BUCKET_NAME: z.string().optional(),
  R2_PUBLIC_BASE_URL: optionalUrl,

  META_APP_ID: z.string().optional(),
  META_APP_SECRET: z.string().optional(),
  META_GRAPH_API_VERSION: z.string().default("v23.0"),
  META_WEBHOOK_VERIFY_TOKEN: z.string().optional(),
  META_WEBHOOK_APP_SECRET: z.string().optional(),

  GEMINI_API_KEY: z.string().optional(),
  GEMINI_DEFAULT_MODEL: z.string().default("gemini-2.5-flash"),

  JOBS_RUNNER_SECRET: z.string().optional(),
});

export type ServerEnv = z.infer<typeof serverSchema>;

let cached: ServerEnv | null = null;

export function env(): ServerEnv {
  if (cached) return cached;

  const parsed = serverSchema.safeParse(process.env);
  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ");
    throw new Error(`Invalid environment configuration — ${details}`);
  }

  if (parsed.data.NODE_ENV === "production") {
    const required: Array<keyof ServerEnv> = ["DATABASE_URL", "BETTER_AUTH_SECRET"];
    const missing = required.filter((key) => !parsed.data[key]);
    if (missing.length > 0) {
      throw new Error(
        `Missing required production environment variables: ${missing.join(", ")}`,
      );
    }
  }

  cached = parsed.data;
  return cached;
}

/** Test-only hook so unit tests can reset memoised configuration. */
export function __resetEnvCache() {
  cached = null;
}

export class DatabaseNotConfiguredError extends Error {
  constructor() {
    super(
      "DATABASE_URL is not configured. Copy .env.example to .env.local and point it at a Postgres database.",
    );
    this.name = "DatabaseNotConfiguredError";
  }
}

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

export function appUrl(): string {
  return (
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.BETTER_AUTH_URL ||
    "http://localhost:3000"
  ).replace(/\/$/, "");
}

export type IntegrationReadiness = {
  key: "meta" | "storage" | "ai" | "jobs" | "encryption";
  label: string;
  configured: boolean;
  required: string[];
  detail: string;
};

/**
 * A single source of truth for the diagnostics screen. We never claim an
 * integration is available when its credentials are absent.
 */
export function integrationReadiness(): IntegrationReadiness[] {
  const e = env();
  const has = (...values: Array<string | undefined>) => values.every(Boolean);

  return [
    {
      key: "meta",
      label: "Meta platform APIs",
      configured: has(e.META_APP_ID, e.META_APP_SECRET),
      required: ["META_APP_ID", "META_APP_SECRET", "META_WEBHOOK_VERIFY_TOKEN"],
      detail:
        "OAuth, publishing and messaging against Instagram, Facebook Pages and WhatsApp Cloud API.",
    },
    {
      key: "encryption",
      label: "Credential encryption",
      configured: Boolean(e.CREDENTIAL_ENCRYPTION_KEY),
      required: ["CREDENTIAL_ENCRYPTION_KEY"],
      detail: "AES-256-GCM envelope encryption for third-party access tokens at rest.",
    },
    {
      key: "storage",
      label: "Cloudflare R2",
      configured: has(e.R2_ACCOUNT_ID, e.R2_ACCESS_KEY_ID, e.R2_SECRET_ACCESS_KEY, e.R2_BUCKET_NAME),
      required: ["R2_ACCOUNT_ID", "R2_ACCESS_KEY_ID", "R2_SECRET_ACCESS_KEY", "R2_BUCKET_NAME"],
      detail: "Durable object storage for uploaded and generated media.",
    },
    {
      key: "ai",
      label: "AI provider",
      configured: Boolean(e.GEMINI_API_KEY),
      required: ["GEMINI_API_KEY"],
      detail: "Provider-independent AI service, currently routed to Google Gemini.",
    },
    {
      key: "jobs",
      label: "Background job runner",
      configured: Boolean(e.JOBS_RUNNER_SECRET),
      required: ["JOBS_RUNNER_SECRET"],
      detail: "Idempotent publishing and automation workers with retry tracking.",
    },
  ];
}
