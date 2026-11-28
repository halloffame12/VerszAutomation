import type { NextConfig } from "next";

/**
 * Cache Components are intentionally disabled.
 *
 * VERSZ is an authenticated, multi-tenant application where nearly every
 * rendered value is scoped to the current session and workspace. Explicit
 * dynamic rendering with route-level Suspense boundaries gives us predictable
 * tenant isolation, and marketing pages stay static because they never read
 * request data.
 */
const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), browsing-topics=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
