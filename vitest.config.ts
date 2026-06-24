/**
 * Vitest Configuration
 *
 * Vitest chosen over Jest for better ESM compatibility with Next.js 16
 * and faster execution via native TypeScript support (no babel transform step).
 *
 * happy-dom provides a lightweight DOM implementation for component tests —
 * significantly faster than jsdom with sufficient fidelity for UI testing.
 *
 * Path aliases mirror tsconfig.json so imports like @/lib/prisma work in tests.
 */

import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "happy-dom",
    globals: true,
    pool: "threads",
    setupFiles: ["./src/__tests__/setup.ts"],
    include: ["src/**/*.test.{ts,tsx}"],
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
