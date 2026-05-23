import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@leakmap/leak-engine", "@leakmap/db"],
  serverExternalPackages: ["@prisma/client"],
  poweredByHeader: false,
  headers: async () => [
    {
      source: "/(.*)",
      headers: [
        { key: "X-Frame-Options", value: "DENY" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      ],
    },
  ],
};

export default nextConfig;
