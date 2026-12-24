import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    ".cf-build/**",
    ".open-next/**",
    ".wrangler/**",
    // Sortie locale de la CLI Netlify (déploiement)
    ".netlify/**",
    // Sortie Cloudflare / OpenNext
    ".open-next/**",
    "cloudflare-env.d.ts",
  ]),
]);

export default eslintConfig;
