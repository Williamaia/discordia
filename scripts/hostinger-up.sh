#!/usr/bin/env bash
# First-time TLS + production bring-up on a Hostinger (or any) VPS.
# Requires: docker, docker compose, certbot, DOMAIN in .env
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

if [[ ! -f .env ]]; then
  echo "Copy .env.example to .env and edit it first." >&2
  exit 1
fi

# shellcheck disable=SC1091
set -a
source .env
set +a

if [[ -z "${DOMAIN:-}" ]]; then
  echo "DOMAIN is required in .env" >&2
  exit 1
fi

if [[ -z "${CORS_ALLOWED_ORIGINS:-}" ]]; then
  echo "CORS_ALLOWED_ORIGINS is required (use https://${DOMAIN})" >&2
  exit 1
fi

bash scripts/prepare-prod.sh

echo ">> Stopping compose (if running) so certbot can bind :80..."
docker compose -f docker-compose.prod.yml down 2>/dev/null || true

if [[ ! -f "/etc/letsencrypt/live/${DOMAIN}/fullchain.pem" ]]; then
  echo ">> Requesting Let's Encrypt certificate for ${DOMAIN}..."
  if ! command -v certbot >/dev/null 2>&1; then
    echo "Install certbot first: sudo apt update && sudo apt install -y certbot" >&2
    exit 1
  fi
  sudo certbot certonly --standalone -d "${DOMAIN}" --non-interactive --agree-tos \
    --register-unsafely-without-email || \
  sudo certbot certonly --standalone -d "${DOMAIN}"
else
  echo ">> Certificate already exists for ${DOMAIN}"
fi

echo ">> Building and starting production stack..."
docker compose -f docker-compose.prod.yml --env-file .env up -d --build

echo
echo "Done. Open: https://${DOMAIN}"
echo "Tokens are the values in ROOM_TOKENS inside .env"
