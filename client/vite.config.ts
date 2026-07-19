import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const root = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react()],
  resolve: {
    // Keep the browser off the 100MB+ elite registry / daily quest catalogs.
    alias: {
      "@realmfall/shared": path.resolve(root, "../shared/src/client-index.ts"),
    },
  },
  server: { port: 5173 },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("@babylonjs/core")) return "babylon";
          if (id.includes("colyseus.js")) return "colyseus";
          if (id.includes("@paypal")) return "paypal";
          if (id.includes("node_modules/react-dom")) return "react-dom";
          if (id.includes("node_modules/react/")) return "react";
        },
      },
    },
    chunkSizeWarningLimit: 600,
  },
});
