import { defineConfig } from "astro/config";

// https://astro.build/config
export default defineConfig({
  // Statische Landingpage -> 0kB JS per Default, Scripts werden gezielt geladen
  output: "static",
  compressHTML: true,
  build: {
    inlineStylesheets: "auto",
  },
  vite: {
    build: {
      // Hochauflösende Assets nicht inlinen, sondern als Datei ausliefern (Caching)
      assetsInlineLimit: 0,
    },
  },
});
