import react from "@astrojs/react";
import { defineConfig } from "astro/config";
import { offline } from "./scripts/offline.mjs";

export default defineConfig({
  integrations: [react(), offline()],
  trailingSlash: "always",
  devToolbar: { enabled: false },
  // Lets a tablet reach `astro dev` through `tailscale serve`.
  vite: { server: { allowedHosts: [".ts.net"] } },
});
