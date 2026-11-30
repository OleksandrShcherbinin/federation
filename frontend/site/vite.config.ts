import { reactRouter } from "@react-router/dev/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [reactRouter()],
  resolve: {
    tsconfigPaths: true,
  },
  server: {
    // Caddy (http://localhost:8080) forwards every path that isn't /api or /admin here.
    host: true,
    port: 5173,
    strictPort: true,
  },
});
