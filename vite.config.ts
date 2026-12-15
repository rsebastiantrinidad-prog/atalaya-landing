import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

// La landing corre en :5180 para no chocar con el radar (8000), su front (5173) ni la demo (8010).
export default defineConfig({
  plugins: [react()],
  server: { port: 5180, strictPort: true },
  preview: { port: 5180 },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/test-setup.ts"],
    css: false,
  },
});
