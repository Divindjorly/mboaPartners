#!/bin/sh
# Déploiement Cloudflare Workers (manuel) : npm run cf:deploy  — ou  npm run cf:deploy -- --dry  (build sans envoi).
# OpenNext recopie les fichiers .env, .env.local… DANS le Worker : on construit toujours dans une copie du dossier
# (.cf-build/, ignorée par git) d'où ces fichiers sont exclus. Les vraies valeurs viennent des « vars » de
# wrangler.jsonc et des secrets Cloudflare (npx wrangler secret put NOM).
set -eu
SRC=$(cd "$(dirname "$0")/.." && pwd)
BUILD="$SRC/.cf-build"
mkdir -p "$BUILD"
rsync -a --delete --delete-excluded \
  --exclude '/.cf-build' --exclude '/.git' --exclude '/.next' --exclude '/.open-next' --exclude '/.wrangler' \
  --exclude '.env' --exclude '.env.*' --exclude '.dev.vars*' \
  "$SRC/" "$BUILD/"
cd "$BUILD"
if find . -name 'node_modules' -prune -o \( -name '.env' -o -name '.env.*' -o -name '.dev.vars*' \) -print | grep -q .; then
  echo "Fichier .env présent dans la copie de build : arrêt." >&2
  exit 1
fi
# Valeurs factices pour la validation du build seulement (jamais utilisées à l'exécution)
NEXT_TELEMETRY_DISABLED=1 MBOA_API_BASE_URL=https://api.mboaeat.tech SESSION_SECRET=$(openssl rand -hex 32) npx opennextjs-cloudflare build
if [ "${1:-}" = "--dry" ]; then
  echo "Build OK (aucun envoi)."
  exit 0
fi
npx opennextjs-cloudflare deploy
