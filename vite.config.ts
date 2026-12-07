import { fileURLToPath, URL } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  server: {
    // Allow the dev server to be reached through ngrok. A leading dot allows
    // any subdomain, so a new free ngrok URL keeps working.
    allowedHosts: [".ngrok-free.dev", "edginess-shadiness-semisoft.ngrok-free.dev"],
  },
  preview: {
    allowedHosts: [".ngrok-free.dev", "edginess-shadiness-semisoft.ngrok-free.dev"],
  },
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  test: {
    environment: "jsdom",
    globals: false,
    setupFiles: "./tests/setup.ts",
    css: true,
  },
});
