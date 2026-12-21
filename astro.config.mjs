import { defineConfig } from "astro/config";

// Static site. `astro build` writes the site to ./out, the same folder the
// Freebuff Sites deploy and the local preview server use.
export default defineConfig({
  output: "static",
  outDir: "out",
  publicDir: "public",
});
