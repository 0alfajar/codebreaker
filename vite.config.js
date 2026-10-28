import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  base: "./",
  test: {
    environment: "jsdom",
    setupFiles: "./src/test/setup.js",
    globals: true,
    // Tests that type a whole message letter by letter take a few seconds, more on a slow machine
    // running every file at once, so they get 15 seconds instead of the default 5.
    testTimeout: 15000,
  },
});
