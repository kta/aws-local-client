/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// CI runners run several workflows at once, so jsdom component tests intermittently
// lose the CPU long enough to blow past the local 5s default (see the ECS
// ClusterDetailPage service-create timeout). Give them headroom and one retry there;
// keep the tight defaults locally so real slowness still surfaces during development.
const isCI = !!process.env.CI;

export default defineConfig({
  plugins: [react(), tailwindcss()],
  clearScreen: false,
  server: { port: 5173, strictPort: true },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/test-setup.ts"],
    exclude: ["**/node_modules/**", "**/dist/**", "**/.claude/**", "**/src-tauri/**"],
    testTimeout: isCI ? 20000 : 5000,
    hookTimeout: isCI ? 20000 : 10000,
    retry: isCI ? 1 : 0,
  },
});
