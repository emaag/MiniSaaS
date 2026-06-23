/**
 * Next.js Configuration
 *
 * output: "standalone" — produces a self-contained build that includes only
 * the necessary node_modules files. This is critical for Docker deployments
 * as it dramatically reduces the image size (from ~500MB to ~100MB) by
 * excluding dev dependencies and unused packages.
 *
 * allowedDevOrigins — required for WSL2 development where the browser
 * accesses the dev server via the WSL network IP rather than localhost.
 * Without this, Next.js blocks cross-origin HMR (Hot Module Replacement) requests.
 */

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  allowedDevOrigins: ["172.28.214.4"],
};

export default nextConfig;
