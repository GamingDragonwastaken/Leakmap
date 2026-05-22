import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@leakmap/leak-engine", "@leakmap/db"],
  serverExternalPackages: ["@prisma/client"],
};

export default nextConfig;
