import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

/** Tests unitaires du domaine (logique pure + implémentations mock). */
export default defineConfig({
  resolve: {
    alias: {
      "#": fileURLToPath(new URL("./src", import.meta.url)),
      // Garde-fou Next.js « serveur uniquement » : sans objet hors du bundler
      "server-only": fileURLToPath(new URL("./src/test/serverOnlyStub.ts", import.meta.url)),
    },
  },
  test: { environment: "node", include: ["src/**/*.test.ts"] },
});
