import { defineConfig } from "vitest/config";

// Separate from vite.config.ts: the React Router plugin doesn't run under Vitest.
export default defineConfig({
  resolve: {
    tsconfigPaths: true,
  },
  test: {
    environment: "jsdom",
  },
});
