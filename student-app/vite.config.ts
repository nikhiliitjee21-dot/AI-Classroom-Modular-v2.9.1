import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import path from "path";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const apiTarget = env.VITE_API_URL || process.env.VITE_API_URL || "http://localhost:3000";

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "."),
      },
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (!id.includes("node_modules")) return;
            if (id.includes("firestore")) return "vendor-firestore";
            if (id.includes("firebase") || id.includes("@firebase")) return "vendor-firebase";
            if (id.includes("katex")) return "vendor-katex";
            if (id.includes("motion") || id.includes("framer-motion")) return "vendor-motion";
            if (id.includes("lucide-react")) return "vendor-icons";
            if (id.includes("@google/genai")) return "vendor-genai";
            if (
              id.includes("html2pdf") ||
              id.includes("jspdf") ||
              id.includes("html2canvas") ||
              id.includes("html-to-image") ||
              id.includes("qrcode") ||
              id.includes("canvas-confetti")
            ) {
              return "vendor-media-export";
            }
            if (id.includes("react-dom") || id.includes("/react/") || id.includes("scheduler")) {
              return "vendor-react";
            }
          },
        },
      },
    },
    server: {
      port: 5173,
      proxy: {
        "/api": {
          target: apiTarget,
          changeOrigin: true,
          ws: true,
        },
        "/ws": {
          target: apiTarget,
          changeOrigin: true,
          ws: true,
        },
      },
    },
  };
});
