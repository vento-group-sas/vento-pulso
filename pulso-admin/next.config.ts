import type { NextConfig } from "next";
import { resolve } from "node:path";

// Keep the approved repository tracing boundary for future shared validators.
const repositoryRoot = resolve(process.cwd(), "..");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  turbopack: {
    root: repositoryRoot,
  },
  outputFileTracingRoot: repositoryRoot,
};

export default nextConfig;
