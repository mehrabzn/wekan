#!/bin/sh
# Issues a Let's Encrypt certificate when this host is reachable on port 80
# under CERTBOT_DOMAIN. Nothing is requested unless both variables are set.
# The files land where Administration / Certificate and nginx expect them.
set -eu
if [ -z "${CERTBOT_DOMAIN:-}" ] || [ -z "${CERTBOT_EMAIL:-}" ]; then
  echo "Set CERTBOT_DOMAIN and CERTBOT_EMAIL. No certificate was requested." >&2
  exit 1
fi
DEST="${ENTERPRISE_TLS_DIR:-/data/tls}/current"
mkdir -p "$DEST"
certbot certonly --standalone --non-interactive --agree-tos \
  --email "$CERTBOT_EMAIL" -d "$CERTBOT_DOMAIN" \
  --deploy-hook "cp /etc/letsencrypt/live/$CERTBOT_DOMAIN/fullchain.pem $DEST/fullchain.pem && cp /etc/letsencrypt/live/$CERTBOT_DOMAIN/privkey.pem $DEST/privkey.pem && chmod 600 $DEST/privkey.pem"
echo "Certificate files are in $DEST. Reload the reverse proxy to serve them."
