import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const proxy = {
  "/api/": {
    target: process.env.CLUBFLOW_API_TARGET || "http://localhost:3001",
    changeOrigin: true,
  },
};

export default defineConfig({
  plugins: [react()],
  server: { proxy },
  preview: { proxy },
});
