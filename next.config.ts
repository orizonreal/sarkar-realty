import type { NextConfig } from "next";
import { company } from "./content/company";
import { productionIndexingAllowed } from "./lib/launch";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

// Match only the exact canonical hostname. Next.js treats host values as regular expressions.
const canonicalHost = new URL(company.url).hostname.replaceAll(".", "[.]");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        source: "/:path*",
        // Once approved, only exempt the canonical host from this header.
        missing: productionIndexingAllowed() ? [{ type: "host", value: canonicalHost }] : undefined,
        headers: [{ key: "X-Robots-Tag", value: "noindex" }],
      },
      {
        source: "/:folder(art|media|sara)/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=86400" }],
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;
