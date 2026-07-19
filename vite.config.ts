/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  // Served from a GitHub Pages project site at /enrolment-leak-audit/.
  // Change to "/" for a root domain (Vercel/Netlify/custom domain).
  base: "/enrolment-leak-audit/",
  plugins: [react(), tailwindcss()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: "./src/test-setup.ts",
  },
});
