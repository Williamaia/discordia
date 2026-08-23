#!/usr/bin/env bash
# Prepares nginx/nginx.prod.conf from DOMAIN in .env (or environment).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

if [[ -f .env ]]; then
  # shellcheck disable=SC1091
  set -a
  source .env
  set +a
fi

if [[ -z "${DOMAIN:-}" ]]; then
  echo "ERROR: set DOMAIN in .env (e.g. discordia.seudominio.com)" >&2
  exit 1
fi

mkdir -p certbot/www nginx
sed "s/__DOMAIN__/${DOMAIN}/g" nginx/nginx.conf.template > nginx/nginx.prod.conf
echo "Wrote nginx/nginx.prod.conf for domain: ${DOMAIN}"
