// Next.js sur Cloudflare Workers (adaptateur OpenNext). Pas de revalidation (ISR) dans l'app : les pages
// pré-rendues sont servies depuis les fichiers statiques du Worker, sans stockage R2.
import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
  enableCacheInterception: true,
});
