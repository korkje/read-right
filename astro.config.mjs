import react from "@astrojs/react";
import { defineConfig } from "astro/config";

export default defineConfig({
  integrations: [react()],
  trailingSlash: "always",
  devToolbar: { enabled: false },
  // Lets a tablet reach `astro dev` through `tailscale serve`.
  vite: { server: { allowedHosts: [".ts.net"] } },
});
