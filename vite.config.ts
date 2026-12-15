import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

// La landing corre en :5180 para no chocar con el producto (8000), su front (5173) ni la demo (8010).
export default defineConfig({
  plugins: [react()],
  // rutas relativas: el build funciona igual en GitHub Pages (/landing_local_radar_lead/) que en cualquier carpeta
  base: "./",
  // dos páginas: la landing (index.html) y la demo (demo/index.html), cada una con su propio código
  build: {
    rollupOptions: {
      input: {
        main: "index.html",
        demo: "demo/index.html",
      },
    },
  },
  server: { port: 5180, strictPort: true },
  preview: { port: 5180 },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/test-setup.ts"],
    css: false,
  },
});
