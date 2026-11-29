import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://samgard.com",
  output: "static",
  trailingSlash: "never",
  build: {
    format: "file",
  },
});
