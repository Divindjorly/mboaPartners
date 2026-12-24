import "server-only";

import { randomBytes } from "node:crypto";
import { z } from "zod";

/**
 * Configuration serveur validée (OWASP A02 — Security Misconfiguration).
 * Évaluée paresseusement au premier accès afin que les runtimes serverless (Cloudflare Workers / OpenNext)
 * aient le temps d'injecter `process.env` lors du traitement de la requête.
 */
const envSchema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    MBOA_API_BASE_URL: z.url().default("http://localhost:4200"),
    MBOA_API_TIMEOUT_MS: z.coerce.number().int().min(1000).max(60000).default(15000),
    /** Nombre de proxys de confiance devant l'application (lecture sûre de X-Forwarded-For). */
    TRUSTED_PROXY_HOPS: z.coerce.number().int().min(0).max(5).default(1),
    /** Sur Cloudflare : l'IP du client est celle de l'en-tête cf-connecting-ip, posé par Cloudflare (non falsifiable). */
    TRUST_CF_CONNECTING_IP: z.enum(["true", "false"]).default("false").transform((v) => v === "true"),
    /** Clé de chiffrement du cookie de session (≥ 32 caractères, obligatoire en production). */
    SESSION_SECRET: z.string().min(32).optional(),
    /** Secret partagé avec l'API : lui permet de croire l'adresse IP du visiteur transmise par le panel (limites par adresse). */
    PANEL_PROXY_SECRET: z.string().min(32).optional(),
    /** Destinations après approbation du dossier. */
    MERCHANT_PLATFORM_URL: z.url().default("https://mboadash.bokokoromel.workers.dev"),
    FLEET_PANEL_URL: z.url().default("https://mboa-flotte.mboa-admin.workers.dev"),
    /**
     * Carte de l'inscription resto (recherche d'adresse, repère à placer). Sans clé : saisie des coordonnées seulement.
     * La clé est envoyée au navigateur : la restreindre au domaine du site (console Google Cloud → Identifiants →
     * Restrictions HTTP) et aux API « Maps JavaScript » et « Places API (New) ».
     */
    GOOGLE_MAPS_API_KEY: z.string().regex(/^[\w-]{20,60}$/).optional(),
    /** Identifiant de style de carte (requis pour les repères avancés) ; « DEMO_MAP_ID » pour les essais. */
    GOOGLE_MAPS_MAP_ID: z.string().regex(/^[\w-]{1,64}$/).default("DEMO_MAP_ID"),
  })
  .superRefine((cfg, ctx) => {
    // OWASP A04 — Cryptographic Failures : jamais d'appel en clair vers l'API en production
    if (cfg.NODE_ENV === "production" && !cfg.MBOA_API_BASE_URL.startsWith("https://")) {
      ctx.addIssue({ code: "custom", path: ["MBOA_API_BASE_URL"], message: "HTTPS obligatoire en production" });
    }
    // OWASP A07 : une clé de session aléatoire par démarrage déconnecterait tout le monde à chaque déploiement
    if (cfg.NODE_ENV === "production" && !cfg.SESSION_SECRET) {
      ctx.addIssue({ code: "custom", path: ["SESSION_SECRET"], message: "SESSION_SECRET obligatoire en production" });
    }
  });

export type ServerEnv = z.infer<typeof envSchema>;

let cachedEnv: ServerEnv | null = null;
let cachedEphemeralSecret: string | null = null;

const readEnv = (): ServerEnv => {
  if (cachedEnv) return cachedEnv;
  cachedEnv = envSchema.parse({
    NODE_ENV: process.env.NODE_ENV,
    MBOA_API_BASE_URL: process.env.MBOA_API_BASE_URL || undefined,
    MBOA_API_TIMEOUT_MS: process.env.MBOA_API_TIMEOUT_MS || undefined,
    TRUSTED_PROXY_HOPS: process.env.TRUSTED_PROXY_HOPS || undefined,
    TRUST_CF_CONNECTING_IP: process.env.TRUST_CF_CONNECTING_IP || undefined,
    SESSION_SECRET: process.env.SESSION_SECRET || undefined,
    PANEL_PROXY_SECRET: process.env.PANEL_PROXY_SECRET || undefined,
    MERCHANT_PLATFORM_URL: process.env.MERCHANT_PLATFORM_URL || undefined,
    FLEET_PANEL_URL: process.env.FLEET_PANEL_URL || undefined,
    GOOGLE_MAPS_API_KEY: process.env.GOOGLE_MAPS_API_KEY || undefined,
    GOOGLE_MAPS_MAP_ID: process.env.GOOGLE_MAPS_MAP_ID || undefined,
  });
  return cachedEnv;
};

export const env: ServerEnv = new Proxy({} as ServerEnv, {
  get(_target, prop: keyof ServerEnv) {
    return readEnv()[prop];
  },
});

export const isProduction = process.env.NODE_ENV === "production";

/** En développement sans SESSION_SECRET : clé éphémère (les sessions tombent au redémarrage). */
export const getSessionSecret = (): string => {
  if (env.SESSION_SECRET) return env.SESSION_SECRET;
  cachedEphemeralSecret ??= randomBytes(32).toString("base64");
  return cachedEphemeralSecret;
};
